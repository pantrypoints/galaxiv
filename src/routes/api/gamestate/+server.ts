import type { RequestHandler } from './$types';
import { json, error } from '@sveltejs/kit';
import { stars, planets, colonies, tech, transfers, users } from '$lib/db/schema';
import { eq } from 'drizzle-orm';
import { computeColonyTick } from '$lib/game/mechanics';
import { generateId } from '$lib/auth';

export const GET: RequestHandler = async ({ locals }) => {
	if (!locals.user) throw error(401, 'Unauthorized');

	const db = locals.db;
	const now = Math.floor(Date.now() / 1000);

	const [allStars, allPlanets, allColonies, userTech, allUsers, activeTransfers] = await Promise.all([
		db.select().from(stars),
		db.select().from(planets),
		db.select().from(colonies),
		db.select().from(tech).where(eq(tech.user_id, locals.user.id)).get(),
		db.select({ id: users.id, username: users.username, color: users.color }).from(users),
		db.select().from(transfers).where(eq(transfers.status, 'in_transit'))
	]);

	// ── Resolve arrived transfers ─────────────────────────────────────────────
	const arrivedTransfers = activeTransfers.filter(t => t.arrival_time <= now);
	// Re-query colonies after mutations to keep state fresh
	let freshColonies = [...allColonies];

	for (const t of arrivedTransfers) {
		const targetColony = freshColonies.find(c => c.planet_id === t.to_planet_id);

		if (targetColony && targetColony.user_id === t.user_id) {
			// Same faction — reinforce
			const newPop = targetColony.population + t.population;
			await db.update(colonies).set({ population: newPop }).where(eq(colonies.id, targetColony.id));
			freshColonies = freshColonies.map(c => c.id === targetColony.id ? { ...c, population: newPop } : c);

		} else if (targetColony && t.is_invasion) {
			// Combat: each side loses the other's attacking force.
			// Attacker wins only if their fleet is strictly larger than the defender.
			// Minimum surviving population is 1,000.
			if (t.population > targetColony.population) {
				// Attacker wins — colony flips, remaining = attacker - defender
				const remainPop = Math.max(1000, Math.round(t.population - targetColony.population));
				await db.update(colonies).set({
					user_id: t.user_id,
					population: remainPop
				}).where(eq(colonies.id, targetColony.id));
				freshColonies = freshColonies.map(c =>
					c.id === targetColony.id ? { ...c, user_id: t.user_id, population: remainPop } : c
				);
			} else {
				// Defender holds — loses attacker pop, minimum 1,000 remains
				const remainPop = Math.max(1000, Math.round(targetColony.population - t.population));
				await db.update(colonies).set({ population: remainPop }).where(eq(colonies.id, targetColony.id));
				freshColonies = freshColonies.map(c => c.id === targetColony.id ? { ...c, population: remainPop } : c);
			}

		} else if (!targetColony) {
			// Colonize empty planet
			const planet = allPlanets.find(p => p.id === t.to_planet_id);
			if (planet) {
				const newColony = {
					id: generateId(),
					planet_id: planet.id,
					user_id: t.user_id,
					population: t.population,
					research_allocation: 0.5,
					resources: planet.base_resources * 0.5,
					accumulated_research: 0,
					accumulated_industry: 0,
					last_updated: now
				};
				await db.insert(colonies).values(newColony);
				freshColonies.push(newColony);
			}
		}
		await db.update(transfers).set({ status: 'arrived' }).where(eq(transfers.id, t.id));
	}

	// ── Lazy-tick current user's colonies ─────────────────────────────────────
	const myTech = userTech ?? {
		propulsion_level: 1, ecology_level: 1, industry_level: 1,
		research_points: 0, user_id: locals.user.id
	};

	const updatedColonies: typeof freshColonies = [];
	let researchGainedThisTick = 0;

	for (const colony of freshColonies) {
		if (colony.user_id !== locals.user.id) {
			updatedColonies.push(colony);
			continue;
		}
		const planet = allPlanets.find(p => p.id === colony.planet_id);
		if (!planet) continue;

		const prevAccumResearch = colony.accumulated_research;
		const tick = computeColonyTick(colony, planet, myTech, now);

		if (tick.starved) {
			await db.delete(colonies).where(eq(colonies.id, colony.id));
			continue;
		}

		await db.update(colonies).set(tick).where(eq(colonies.id, colony.id));
		updatedColonies.push({ ...colony, ...tick });

		// Accumulate only the DELTA of research generated this tick
		researchGainedThisTick += Math.max(0, tick.accumulated_research - prevAccumResearch);
	}

	// ── Update tech research_points (add delta, don't overwrite) ─────────────
	let updatedResearchPoints = myTech.research_points;
	if (researchGainedThisTick > 0 && userTech) {
		updatedResearchPoints = myTech.research_points + researchGainedThisTick;
		await db.update(tech)
			.set({ research_points: updatedResearchPoints })
			.where(eq(tech.user_id, locals.user.id));
	}

	return json({
		stars: allStars,
		planets: allPlanets,
		colonies: updatedColonies,
		tech: { ...myTech, research_points: updatedResearchPoints },
		users: allUsers,
		transfers: activeTransfers.filter(t => t.arrival_time > now),
		serverTime: now
	});
};
