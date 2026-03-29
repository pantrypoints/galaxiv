import type { RequestHandler } from './$types';
import { json } from '@sveltejs/kit';
import { seedDatabase } from '$lib/game/seed';

export const POST: RequestHandler = async ({ locals }) => {
	await seedDatabase(locals.db);
	return json({ ok: true });
};
