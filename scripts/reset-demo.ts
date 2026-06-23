// Disposable demo: wipe the demo DB and reseed it. TRUNCATE keeps the TaskPeriod
// view valid (tables aren't dropped). Run on a schedule or from an admin action.
import postgres from 'postgres';
import { demoUrl } from '../src/db/connection';
import { runSeed } from './seed';

const sql = postgres(demoUrl, { max: 1 });
await sql`TRUNCATE "Execution", "Task", "Division", "Person", "Session", "User" RESTART IDENTITY CASCADE`;
// Settings holds the singleton row, so clear it in place rather than truncating.
await sql`UPDATE "Settings" SET "hardZeroAt" = NULL`;
await sql.end();

await runSeed(demoUrl, { demo: true });
console.log('demo database reset');
process.exit(0);
