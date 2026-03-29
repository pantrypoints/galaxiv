import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { stars, planets, colonies, tech } from '$lib/db/schema';
import { eq } from 'drizzle-orm';

export const load: PageServerLoad = async ({ locals }) => {
	if (!locals.user) throw redirect(302, '/auth/login');

	const db = locals.db;
	const [allStars, allPlanets, allColonies, userTech] = await Promise.all([
		db.select().from(stars),
		db.select().from(planets),
		db.select().from(colonies),
		db.select().from(tech).where(eq(tech.user_id, locals.user.id)).get()
	]);

	return {
		user: { id: locals.user.id, username: locals.user.username, color: locals.user.color, home_star_id: locals.user.home_star_id },
		stars: allStars,
		planets: allPlanets,
		colonies: allColonies,
		tech: userTech ?? { propulsion_level: 1, ecology_level: 1, industry_level: 1, research_points: 0, user_id: locals.user.id }
	};
};
