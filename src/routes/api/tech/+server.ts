import type { RequestHandler } from './$types';
import { json, error } from '@sveltejs/kit';
import { tech, colonies } from '$lib/db/schema';
import { eq } from 'drizzle-orm';
import { techUpgradeCost } from '$lib/game/mechanics';

export const POST: RequestHandler = async ({ request, locals }) => {
	if (!locals.user) throw error(401, 'Unauthorized');

	const { category } = await request.json() as { category: 'propulsion' | 'ecology' | 'industry' };
	if (!['propulsion', 'ecology', 'industry'].includes(category)) throw error(400, 'Invalid category');

	const db = locals.db;
	const userTech = await db.select().from(tech).where(eq(tech.user_id, locals.user.id)).get();
	if (!userTech) throw error(500, 'Tech record not found');

	const currentLevel = userTech[`${category}_level` as keyof typeof userTech] as number;
	if (currentLevel >= 10) throw error(400, 'Max level reached');

	const cost = techUpgradeCost(category, currentLevel);
	if (userTech.research_points < cost) {
		throw error(400, `Insufficient research (need ${cost.toFixed(0)}, have ${userTech.research_points.toFixed(0)})`);
	}

	await db.update(tech).set({
		[`${category}_level`]: currentLevel + 1,
		research_points: userTech.research_points - cost
	}).where(eq(tech.user_id, locals.user.id));

	return json({ ok: true, newLevel: currentLevel + 1 });
};
