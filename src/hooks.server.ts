import type { Handle } from '@sveltejs/kit';
import { createDb } from '$lib/db';
import { sessions, users } from '$lib/db/schema';
import { eq } from 'drizzle-orm';

export const handle: Handle = async ({ event, resolve }) => {
	const env = event.platform?.env as Record<string, string> | undefined;
	const dbUrl = env?.TURSO_DATABASE_URL ?? process.env.TURSO_DATABASE_URL ?? '';
	const dbToken = env?.TURSO_AUTH_TOKEN ?? process.env.TURSO_AUTH_TOKEN;

	const db = createDb(dbUrl, dbToken);
	event.locals.db = db;

	// Auth: check session cookie
	const sessionId = event.cookies.get('session');
	if (sessionId) {
		const now = Math.floor(Date.now() / 1000);
		const session = await db.select().from(sessions).where(eq(sessions.id, sessionId)).get();

		if (session && session.expires_at > now) {
			const user = await db.select().from(users).where(eq(users.id, session.user_id)).get();
			if (user) {
				event.locals.user = user;
			}
		}
	}

	return resolve(event);
};
