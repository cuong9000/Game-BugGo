import { PGlite } from "@electric-sql/pglite";

export async function createTestDatabase() {
  const client = new PGlite();
  await client.waitReady;
  return {
    query: (statement, parameters) => client.query(statement, parameters),
    exec: statement => client.exec(statement),
    close: () => client.close()
  };
}
