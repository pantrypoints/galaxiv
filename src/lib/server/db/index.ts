import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import * as schema from './schema';

export type Env = {
  TURSO_URL: string;
  TURSO_AUTH_TOKEN: string;
  SESSION_SECRET: string;
};

export function getDb(env: Env) {
  const client = createClient({
    url: env.TURSO_URL,
    authToken: env.TURSO_AUTH_TOKEN,
  });
  return drizzle(client, { schema });
}

export type DB = ReturnType<typeof getDb>;
