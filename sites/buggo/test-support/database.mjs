import { PGlite } from "@electric-sql/pglite";
import {readFileSync} from 'node:fs';

export async function createTestDatabase() {
  const client = new PGlite();
  await client.waitReady;
  // PGlite fixtures only. Hosted database migrations remain a manual owner operation.
  await client.exec(readFileSync(new URL('../migrations/003-postgres.sql',import.meta.url),'utf8'));
  await client.exec(readFileSync(new URL('../migrations/004-supabase.sql',import.meta.url),'utf8'));
  await client.exec(readFileSync(new URL('../migrations/010-spider-web-master.sql',import.meta.url),'utf8'));
  await client.exec(readFileSync(new URL('../migrations/012-early-exit.sql',import.meta.url),'utf8'));
  return {
    query: (statement, parameters) => client.query(statement, parameters),
    exec: statement => client.exec(statement),
    close: () => client.close()
  };
}
