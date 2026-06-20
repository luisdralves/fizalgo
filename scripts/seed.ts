// Seeds domain data (people, divisions, tasks) into a target database.
// The TaskPeriod view is created by migration 0001, not here.
// The real DB prefers seed/seed.json (gitignored real data) if present; the demo DB
// ALWAYS uses the generic seed/seed.example.json so real data never leaks into it.
import { existsSync, readFileSync } from 'node:fs';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { division, person, task } from '../src/db/schema';
import { spans } from '../src/lib/span-enum';

type SeedFile = {
  people: { name: string }[];
  divisions: { name: string; tasks?: { freq: string; name: string; xp: number; description?: string }[] }[];
};

const loadSeed = (demo: boolean): SeedFile => {
  const path = !demo && existsSync('seed/seed.json') ? 'seed/seed.json' : 'seed/seed.example.json';
  console.log(`seeding from ${path}`);
  return JSON.parse(readFileSync(path, 'utf8'));
};

export const runSeed = async (url: string, { demo = false }: { demo?: boolean } = {}) => {
  const seed = loadSeed(demo);
  const sql = postgres(url, { max: 1 });
  const db = drizzle(sql);

  await db.insert(person).values(seed.people);

  const divisions = await db
    .insert(division)
    .values(seed.divisions.map(({ name }) => ({ name })))
    .returning({ id: division.id, name: division.name });
  const idByName = Object.fromEntries(divisions.map(d => [d.name, d.id]));

  const tasks = seed.divisions.flatMap(({ tasks = [], name }) =>
    tasks.map(({ freq, ...rest }) => {
      const [nStr, everyNStr, everySpan] = freq.split('.');
      const n = Number(nStr);
      const everyN = Number(everyNStr);
      if (Number.isNaN(n) || Number.isNaN(everyN) || !spans.includes(everySpan as (typeof spans)[number])) {
        throw new Error(`Invalid task frequency for "${rest.name}": ${freq}`);
      }
      return { ...rest, divisionId: idByName[name], n, everyN, everySpan: everySpan as (typeof spans)[number] };
    }),
  );
  if (tasks.length) {
    await db.insert(task).values(tasks);
  }

  await sql.end();
  console.log(`seeded ${seed.people.length} people, ${divisions.length} divisions, ${tasks.length} tasks`);
};

if ((import.meta as { main?: boolean }).main) {
  const { realUrl } = await import('../src/db/connection');
  await runSeed(realUrl);
  process.exit(0);
}
