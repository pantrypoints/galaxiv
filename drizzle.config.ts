import { defineConfig } from 'drizzle-kit';

const url = process.env.TURSO_DATABASE_URL ?? 'file:local.db';
const isLocal = url.startsWith('file:') || url.startsWith('./') || !url.includes('://');

export default defineConfig(
	isLocal
		? {
				schema: './src/lib/db/schema.ts',
				out: './drizzle',
				dialect: 'sqlite',
				dbCredentials: { url }
			}
		: {
				schema: './src/lib/db/schema.ts',
				out: './drizzle',
				dialect: 'turso',
				dbCredentials: {
					url,
					authToken: process.env.TURSO_AUTH_TOKEN ?? ''
				}
			}
);
