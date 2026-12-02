import postgres from "postgres";

export function connectPostgres(databaseUrl) {
  const url = new URL(databaseUrl);
  const local = ["127.0.0.1", "localhost", "[::1]"].includes(url.hostname);
  const ca = process.env.SUPABASE_DB_CA?.replace(/\\n/g, "\n");
  const insecureTls = process.env.SUPABASE_DB_INSECURE_TLS === "1";
  const ssl = local && !ca ? undefined : {
    rejectUnauthorized: !insecureTls,
    ...(ca ? { ca } : {})
  };
  const client = postgres(url.href, { max: 1, prepare: false, connect_timeout: 10, ssl });
  return {
    query: async (statement, parameters = []) => {
      const rows = await client.unsafe(statement, parameters);
      return { rows, rowCount: rows.count };
    },
    exec: statement => client.unsafe(statement),
    close: () => client.end({ timeout: 5 })
  };
}
