import type { RequestHandler } from './$types';
import { json, error } from '@sveltejs/kit';
import { users, colonies, tech } from '$lib/db/schema';

export const GET: RequestHandler = async ({ locals }) => {
	if (!locals.user) throw error(401, 'Unauthorized');
	const db = locals.db;
	const [allUsers, allColonies, allTech] = await Promise.all([
		db.select({ id: users.id, username: users.username, color: users.color }).from(users),
		db.select().from(colonies),
		db.select().from(tech)
	]);
	return json({ users: allUsers, colonies: allColonies, tech: allTech });
};
