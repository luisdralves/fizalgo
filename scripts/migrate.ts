// Applies every Drizzle migration (incl. the TaskPeriod view) to BOTH databases.
// Runs at container start before the server boots. Each DB keeps its own
// __drizzle_migrations table, so re-runs are no-ops. Creates the databases if missing.
import { drizzle } from 'drizzle-orm/postgres-js';
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import postgres from 'postgres';
import { demoUrl, realUrl } from '../src/db/connection';

const ensureDatabase = async (url: string) => {
  const parsed = new URL(url);
  const dbName = parsed.pathname.replace(/^\//, '');
  const admin = new URL(url);
  admin.pathname = '/postgres';
  const sql = postgres(admin.toString(), { max: 1 });
  try {
    const [{ exists } = { exists: false }] = await sql`
      SELECT EXISTS (SELECT 1 FROM pg_database WHERE datname = ${dbName}) AS exists
    `;
    if (!exists) {
      await sql.unsafe(`CREATE DATABASE "${dbName}"`);
      console.log(`created database "${dbName}"`);
    }
  } finally {
    await sql.end();
  }
};

const run = async (url: string) => {
  await ensureDatabase(url);
  const sql = postgres(url, { max: 1 });
  await migrate(drizzle(sql), { migrationsFolder: './drizzle' });
  await sql.end();
  console.log(`migrated ${new URL(url).pathname.replace(/^\//, '')}`);
};

await run(realUrl);
await run(demoUrl);

process.exit(0);
