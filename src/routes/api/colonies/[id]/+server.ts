import type { RequestHandler } from './$types';
import { json, error } from '@sveltejs/kit';
import { colonies } from '$lib/db/schema';
import { eq, and } from 'drizzle-orm';

export const PATCH: RequestHandler = async ({ request, locals, params }) => {
	if (!locals.user) throw error(401, 'Unauthorized');

	const body = await request.json();
	const { research_allocation } = body;

	if (research_allocation === undefined || research_allocation < 0 || research_allocation > 1) {
		throw error(400, 'Invalid research_allocation (0–1)');
	}

	await locals.db.update(colonies)
		.set({ research_allocation })
		.where(and(eq(colonies.id, params.id), eq(colonies.user_id, locals.user.id)));

	return json({ ok: true });
};
