import type { RequestHandler } from './$types';
import { sessions } from '$lib/db/schema';
import { eq } from 'drizzle-orm';
import { redirect } from '@sveltejs/kit';

export const POST: RequestHandler = async ({ cookies, locals }) => {
	const sessionId = cookies.get('session');
	if (sessionId) {
		await locals.db.delete(sessions).where(eq(sessions.id, sessionId));
		cookies.delete('session', { path: '/' });
	}
	throw redirect(302, '/auth/login');
};
