import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { demoUrl } from '../src/db/connection';
import * as schema from '../src/db/schema';
import { insertRandomExecutions } from '../src/lib/random-executions';

const sql = postgres(demoUrl, { max: 1 });
const db = drizzle(sql, { schema });

const count = await insertRandomExecutions(db);

await sql.end();
console.log(`demo: inserted ${count} random executions`);
process.exit(0);
