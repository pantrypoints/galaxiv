import type { DB } from '$lib/db';
import type { User } from '$lib/db/schema';

declare global {
	namespace App {
		interface Locals {
			db: DB;
			user?: User;
		}
		interface Platform {
			env: {
				TURSO_DATABASE_URL: string;
				TURSO_AUTH_TOKEN: string;
				SESSION_SECRET: string;
			};
		}
	}
}

export {};
