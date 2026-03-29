import type { DB } from '$lib/db';
import { stars, planets } from '$lib/db/schema';
import { REAL_STARS } from './stars';
import { generatePlanetsForStar } from './mechanics';

export async function seedDatabase(db: DB): Promise<void> {
	// Check if already seeded
	const existing = await db.select().from(stars).limit(1);
	if (existing.length > 0) return;

	// Insert stars
	await db.insert(stars).values(REAL_STARS);

	// Generate and insert planets for each star
	const allPlanets = [];
	for (const star of REAL_STARS) {
		const starPlanets = generatePlanetsForStar(star.id, star.name, star.luminosity);
		allPlanets.push(...starPlanets);
	}

	await db.insert(planets).values(allPlanets);
}
