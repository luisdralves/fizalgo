import 'server-only';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { demoUrl, realUrl } from './connection';
import * as schema from './schema';

const make = (url: string) => drizzle(postgres(url, { max: 5 }), { schema });

export type Db = ReturnType<typeof make>;

// Dev-mode HMR singleton (avoid re-creating connection pools on reload) without `var` globals.
const globalForDb = globalThis as unknown as { __dbReal?: Db; __dbDemo?: Db };

export const dbReal = globalForDb.__dbReal ?? make(realUrl);
export const dbDemo = globalForDb.__dbDemo ?? make(demoUrl);

if (process.env.NODE_ENV !== 'production') {
  globalForDb.__dbReal = dbReal;
  globalForDb.__dbDemo = dbDemo;
}
