// Single source of truth for the database connection. Every URL derives from these
// parts; nothing is repeated. No 'server-only' so the migration/seed scripts can import it.
const {
  POSTGRES_USER = '',
  POSTGRES_PASSWORD = '',
  POSTGRES_HOST = 'localhost',
  POSTGRES_PORT = '5432',
  POSTGRES_DB = '',
} = process.env;

const auth = `${encodeURIComponent(POSTGRES_USER)}:${encodeURIComponent(POSTGRES_PASSWORD)}`;
const base = `postgresql://${auth}@${POSTGRES_HOST}:${POSTGRES_PORT}`;

// Two databases in one instance: real (authenticated) + demo (guest sandbox).
export const realUrl = `${base}/${POSTGRES_DB}`;
export const demoUrl = `${base}/${POSTGRES_DB}_demo`;
