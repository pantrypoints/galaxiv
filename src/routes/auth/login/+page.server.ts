import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { users, sessions } from '$lib/db/schema';
import { eq } from 'drizzle-orm';
import { verifyPassword, generateSessionToken } from '$lib/auth';

export const load: PageServerLoad = async ({ locals }) => {
	if (locals.user) throw redirect(302, '/game');
	return {};
};

export const actions: Actions = {
	default: async ({ request, cookies, locals }) => {
		const form = await request.formData();
		const username = String(form.get('username') ?? '').trim();
		const password = String(form.get('password') ?? '');
		if (!username || !password) return fail(400, { error: 'All fields required' });
		const user = await locals.db.select().from(users).where(eq(users.username, username)).get();
		if (!user) return fail(401, { error: 'Invalid credentials' });
		const valid = await verifyPassword(password, user.password_hash);
		if (!valid) return fail(401, { error: 'Invalid credentials' });
		const sessionId = generateSessionToken();
		const expires = Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7;
		await locals.db.insert(sessions).values({ id: sessionId, user_id: user.id, expires_at: expires });
		cookies.set('session', sessionId, { path: '/', httpOnly: true, sameSite: 'lax', secure: false, maxAge: 60 * 60 * 24 * 7 });
		throw redirect(302, '/game');
	}
};
