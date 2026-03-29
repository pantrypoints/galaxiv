import type { RequestHandler } from './$types';
import { json, error } from '@sveltejs/kit';
import { colonies, planets, stars, tech, transfers, users } from '$lib/db/schema';
import { eq } from 'drizzle-orm';
import { transferCost, propulsionRange } from '$lib/game/mechanics';
import { generateId } from '$lib/auth';
import { areNeighborStars, findFreeHomeStar } from '$lib/game/stars';

export const POST: RequestHandler = async ({ request, locals }) => {
	if (!locals.user) throw error(401, 'Unauthorized');

	const body = await request.json();
	const { fromColonyId, toPlanetId, population, isStarter } = body;
	if (!toPlanetId) throw error(400, 'Missing toPlanetId');

	const db = locals.db;
	const now = Math.floor(Date.now() / 1000);

	const toPlanet = await db.select().from(planets).where(eq(planets.id, toPlanetId)).get();
	if (!toPlanet) throw error(404, 'Planet not found');

	const existingColony = await db.select().from(colonies).where(eq(colonies.planet_id, toPlanetId)).get();

	// ── STARTER COLONY ────────────────────────────────────────────────────────
	if (isStarter) {
		const myColonies = await db.select().from(colonies).where(eq(colonies.user_id, locals.user.id));
		if (myColonies.length > 0) throw error(400, 'Already have colonies');
		if (existingColony) throw error(409, 'Planet already colonized');

		const allStars = await db.select().from(stars);

		// Make sure the planet's star is free (no colonies by anyone)
		const allColonies = await db.select().from(colonies);
		const occupiedStarIds = [...new Set(
			allColonies.map(c => {
				const p = /* find planet */ allStars; // placeholder - query properly below
				return null;
			}).filter(Boolean)
		)];

		// Proper query: find which stars already have colonies
		const colonizedPlanets = await db.select({ star_id: planets.star_id })
			.from(planets)
			.innerJoin(colonies, eq(colonies.planet_id, planets.id));
		const colonizedStarIds = new Set(colonizedPlanets.map(r => r.star_id));

		if (colonizedStarIds.has(toPlanet.star_id)) {
			throw error(409, 'That star system is already claimed by another commander');
		}

		const starterColony = {
			id: generateId(),
			planet_id: toPlanetId,
			user_id: locals.user.id,
			population: 1000,
			research_allocation: 0.5,
			resources: toPlanet.base_resources * 0.8,
			accumulated_research: 0,
			accumulated_industry: 500,
			last_updated: now
		};
		await db.insert(colonies).values(starterColony);

		// Record home star on user
		await db.update(users)
			.set({ home_star_id: toPlanet.star_id })
			.where(eq(users.id, locals.user.id));

		return json({ ok: true, starter: true, travelTimeSeconds: 0, industryCost: 0, isInvasion: false });
	}

	// ── NORMAL FLEET DISPATCH ─────────────────────────────────────────────────
	if (!fromColonyId || !population) throw error(400, 'Missing fromColonyId or population');
	const pop = Number(population);
	if (pop < 1000) throw error(400, 'Minimum fleet size is 1,000 population');

	const fromColony = await db.select().from(colonies).where(eq(colonies.id, fromColonyId)).get();
	if (!fromColony || fromColony.user_id !== locals.user.id) throw error(403, 'Not your colony');
	if (fromColony.population < pop + 1000) throw error(400, 'Not enough population (must keep 1,000 minimum)');

	const fromPlanet = await db.select().from(planets).where(eq(planets.id, fromColony.planet_id)).get();
	if (!fromPlanet) throw error(500, 'Origin planet not found');

	const [fromStar, toStar] = await Promise.all([
		db.select().from(stars).where(eq(stars.id, fromPlanet.star_id)).get(),
		db.select().from(stars).where(eq(stars.id, toPlanet.star_id)).get()
	]);
	if (!fromStar || !toStar) throw error(500, 'Star data missing');

	// ── Nearest-star restriction ──────────────────────────────────────────────
	if (fromStar.id !== toStar.id) {
		const allStars = await db.select().from(stars);
		if (!areNeighborStars(fromStar.id, toStar.id, allStars)) {
			throw error(400, `${toStar.name} is not a neighboring system. You can only send fleets to your 2 nearest stars.`);
		}
	}

	const userTech = await db.select().from(tech).where(eq(tech.user_id, locals.user.id)).get();
	if (!userTech) throw error(500, 'Tech record not found');

	const { industryCost, travelTimeSeconds } = transferCost(fromStar, toStar, pop, userTech.propulsion_level);
	if (fromColony.accumulated_industry < industryCost) {
		throw error(400, `Need ${Math.ceil(industryCost)} IP, have ${Math.floor(fromColony.accumulated_industry)} IP`);
	}

	const isInvasion = !!existingColony && existingColony.user_id !== locals.user.id;

	await db.update(colonies).set({
		population: fromColony.population - pop,
		accumulated_industry: fromColony.accumulated_industry - industryCost
	}).where(eq(colonies.id, fromColonyId));

	await db.insert(transfers).values({
		id: generateId(),
		user_id: locals.user.id,
		from_planet_id: fromColony.planet_id,
		to_planet_id: toPlanetId,
		population: pop,
		industry_cost: industryCost,
		status: 'in_transit',
		departure_time: now,
		arrival_time: now + travelTimeSeconds,
		is_invasion: isInvasion
	});

	return json({ ok: true, travelTimeSeconds, industryCost, isInvasion });
};
