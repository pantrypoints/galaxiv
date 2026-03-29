import { eq, and, lte } from 'drizzle-orm';
import type { DB } from './db/index';
import * as schema from './db/schema';
import {
  GAME_HOUR_MS, ECOLOGY_LIVABLE_BONUS, ECOLOGY_GROWTH_BONUS,
  INDUSTRY_OUTPUT_BONUS, INDUSTRY_RESOURCE_REDUCTION,
  INDUSTRY_RESOURCE_FACTOR, STARVATION_RATE, MIN_POPULATION, calcScore
} from '../constants';

// ─────────────────────────────────────────────────────────────────────────────
// MAIN TICK
// Processes all colonies; call from API or Cron trigger
// ─────────────────────────────────────────────────────────────────────────────
export async function processTick(db: DB, forUserId?: number) {
  const now = Date.now();

  // ── Fetch colonies with planet + star + user ──────────────────────────────
  const query = db
    .select({
      colony: schema.colonies,
      planet: schema.planets,
    })
    .from(schema.colonies)
    .innerJoin(schema.planets, eq(schema.planets.id, schema.colonies.planet_id));

  const rows = forUserId
    ? await query.where(eq(schema.colonies.user_id, forUserId))
    : await query;

  // Group by user to fetch tech once per user
  const techCache = new Map<number, { propulsion: number; ecology: number; industry: number }>();

  async function getTech(userId: number) {
    if (techCache.has(userId)) return techCache.get(userId)!;
    const rows = await db.select().from(schema.tech).where(eq(schema.tech.user_id, userId));
    const t = {
      propulsion: rows.find(r => r.category === 'propulsion')?.level ?? 0,
      ecology: rows.find(r => r.category === 'ecology')?.level ?? 0,
      industry: rows.find(r => r.category === 'industry')?.level ?? 0,
    };
    techCache.set(userId, t);
    return t;
  }

  const deadColonies: number[] = [];

  for (const { colony, planet } of rows) {
    const userTech = await getTech(colony.user_id);

    // Hours elapsed since last tick (clamped: max 24 game-hours per call)
    const msElapsed = now - colony.last_tick_at;
    const hoursElapsed = Math.min(24, msElapsed / GAME_HOUR_MS);
    if (hoursElapsed < 0.05) continue; // skip if < 1.5 s real-time

    // ── Tech modifiers ──────────────────────────────────────────────────────
    const effectiveLivableSpace =
      planet.livable_space * (1 + userTech.ecology * ECOLOGY_LIVABLE_BONUS);
    const growthMultiplier =
      planet.pop_growth_multiplier * (1 + userTech.ecology * ECOLOGY_GROWTH_BONUS);
    const industryEfficiency =
      1 + userTech.industry * INDUSTRY_OUTPUT_BONUS;
    const resourceCostReduction =
      Math.max(0.1, 1 - userTech.industry * INDUSTRY_RESOURCE_REDUCTION);

    let { population, resources, industry_points, research_points } = colony;
    const indAlloc = colony.industry_allocation;
    const resAlloc = colony.research_allocation;

    // ── Simulate per hour ───────────────────────────────────────────────────
    // Use fractional hours for smooth progression
    const h = hoursElapsed;

    // Resource consumption per hour
    const subsistence = population * (1 - indAlloc - resAlloc);
    const industryConsume = population * indAlloc * INDUSTRY_RESOURCE_FACTOR * resourceCostReduction;
    const totalConsume = (subsistence + industryConsume) * h;

    // Resource regeneration
    resources = Math.min(
      planet.base_resources * 10,
      resources + planet.resource_regen_rate * h - totalConsume
    );

    if (resources >= 0) {
      // Enough resources — grow population logistically
      const growthRate = growthMultiplier * Math.max(0, 1 - population / effectiveLivableSpace);
      population = Math.min(effectiveLivableSpace, population * (1 + growthRate * h));
    } else {
      // Starvation — pop shrinks, resources go to zero
      population = population * Math.pow(1 - STARVATION_RATE, h);
      resources = 0;
    }

    // Production per hour
    industry_points += population * indAlloc * industryEfficiency * h;
    research_points += population * resAlloc * h;

    if (population < MIN_POPULATION) {
      deadColonies.push(colony.id);
    } else {
      await db.update(schema.colonies)
        .set({ population, resources, industry_points, research_points, last_tick_at: now })
        .where(eq(schema.colonies.id, colony.id));
    }
  }

  // Remove dead colonies
  for (const id of deadColonies) {
    await db.delete(schema.colonies).where(eq(schema.colonies.id, id));
  }

  // ── Process arrived transfers ─────────────────────────────────────────────
  await resolveArrivedTransfers(db, now);

  // ── Update scores ─────────────────────────────────────────────────────────
  await updateScores(db);
}

// ─────────────────────────────────────────────────────────────────────────────
// TRANSFER RESOLUTION
// ─────────────────────────────────────────────────────────────────────────────
async function resolveArrivedTransfers(db: DB, now: number) {
  const arrived = await db
    .select({ transfer: schema.transfers, planet: schema.planets })
    .from(schema.transfers)
    .innerJoin(schema.planets, eq(schema.planets.id, schema.transfers.to_planet_id))
    .where(
      and(
        eq(schema.transfers.status, 'in_flight'),
        lte(schema.transfers.arrival_time, now)
      )
    );

  for (const { transfer, planet } of arrived) {
    const existing = await db
      .select()
      .from(schema.colonies)
      .where(eq(schema.colonies.planet_id, transfer.to_planet_id))
      .get();

    if (!existing) {
      // ── New colony ─────────────────────────────────────────────────────────
      await db.insert(schema.colonies).values({
        planet_id: transfer.to_planet_id,
        user_id: transfer.user_id,
        population: transfer.population,
        industry_allocation: 0.3,
        research_allocation: 0.3,
        resources: planet.base_resources,
        industry_points: 0,
        research_points: 0,
        founded_at: now,
        last_tick_at: now,
      });
    } else if (existing.user_id === transfer.user_id) {
      // ── Reinforce own colony ───────────────────────────────────────────────
      await db.update(schema.colonies)
        .set({ population: existing.population + transfer.population })
        .where(eq(schema.colonies.id, existing.id));
    } else if (transfer.is_invasion) {
      // ── Invasion combat (simple attrition) ────────────────────────────────
      const attackers = transfer.population;
      const defenders = existing.population;
      if (attackers > defenders * 1.2) {
        // Attackers win — take over with remaining troops
        await db.update(schema.colonies)
          .set({
            user_id: transfer.user_id,
            population: Math.max(1, attackers - defenders),
            last_tick_at: now,
          })
          .where(eq(schema.colonies.id, existing.id));
      } else {
        // Defenders hold — lose some pop
        await db.update(schema.colonies)
          .set({ population: Math.max(1, defenders - attackers * 0.7) })
          .where(eq(schema.colonies.id, existing.id));
      }
    }
    // else: transfer from different user without invasion flag — ignore (friendly fire guard)

    await db.update(schema.transfers)
      .set({ status: 'arrived' })
      .where(eq(schema.transfers.id, transfer.id));
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// SCORE UPDATE
// ─────────────────────────────────────────────────────────────────────────────
async function updateScores(db: DB) {
  const allUsers = await db.select({ id: schema.users.id }).from(schema.users);
  for (const { id } of allUsers) {
    const userColonies = await db
      .select({ pop: schema.colonies.population })
      .from(schema.colonies)
      .where(eq(schema.colonies.user_id, id));
    const userTech = await db
      .select({ level: schema.tech.level })
      .from(schema.tech)
      .where(eq(schema.tech.user_id, id));
    const totalPop = userColonies.reduce((s, c) => s + c.pop, 0);
    const techSum = userTech.reduce((s, t) => s + t.level, 0);
    const score = calcScore(totalPop, userColonies.length, techSum);
    await db.update(schema.users).set({ score }).where(eq(schema.users.id, id));
  }
}
