import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/db/schema.ts',
  out: './drizzle',
  dbCredentials: {
    url: process.env.DATABASE_URL_REAL ?? '',
  },
  // Don't let kit try to manage the TaskPeriod view (it ships as a custom migration).
  entities: {
    roles: false,
  },
});
