// Provisions a real-DB user (no open signup). Every user links to a Person.
// Usage: bun scripts/create-user.ts --username luis --password '...' --person Luis
//   --person matches an existing Person by name, or creates one if missing.
import { randomBytes, scrypt } from 'node:crypto';
import { promisify } from 'node:util';
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { realUrl } from '../src/db/connection';
import { person, user } from '../src/db/schema';

const scryptAsync = promisify(scrypt);
const hashPassword = async (password: string) => {
  const salt = randomBytes(16).toString('hex');
  const derived = (await scryptAsync(password.normalize('NFKC'), salt, 64)) as Buffer;
  return `${salt}:${derived.toString('hex')}`;
};

const arg = (name: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i !== -1 ? process.argv[i + 1] : undefined;
};

const username = arg('username');
const password = arg('password');
const personName = arg('person');

if (!username || !password || !personName) {
  throw new Error('Usage: bun scripts/create-user.ts --username <u> --password <p> --person <name>');
}

const sql = postgres(realUrl, { max: 1 });
const db = drizzle(sql);

const found = await db.select({ id: person.id }).from(person).where(eq(person.name, personName)).limit(1);
let personId = found[0]?.id;
if (!personId) {
  const [created] = await db.insert(person).values({ name: personName }).returning({ id: person.id });
  personId = created.id;
  console.log(`created person "${personName}"`);
}

await db.insert(user).values({ username, passwordHash: await hashPassword(password), personId });
await sql.end();
console.log(`created user "${username}" linked to person "${personName}"`);
process.exit(0);
