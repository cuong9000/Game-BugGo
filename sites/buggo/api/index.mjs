import { createBuggo } from "../server.mjs";

export function createVercelHandler(getServer,{disposeServer}={}) {
  return async function handler(request, response) {
    const url = new URL(request.url, "http://localhost");
    const route = url.searchParams.get("_route");
    if (!route || !/^[a-z-]+(?:\/[a-z-]+)*$/.test(route)) {
      response.writeHead(404, { "Content-Type": "application/json; charset=utf-8" });
      response.end(JSON.stringify({ error: "Not found." }));
      return;
    }

    url.searchParams.delete("_route");
    request.url = `/api/${route}${url.search}`;
    let server;
    try {
      server = await getServer();
      // EventEmitter does not await async request listeners. Keep the serverless
      // invocation alive until the database-backed response has actually finished.
      await new Promise((resolve, reject) => {
        const cleanup = () => {
          response.off("finish", finished);
          response.off("close", finished);
          response.off("error", failed);
        };
        const finished = () => { cleanup(); resolve(); };
        const failed = error => { cleanup(); reject(error); };
        if (response.destroyed || response.writableFinished) return resolve();
        response.once("finish", finished);
        response.once("close", finished);
        response.once("error", failed);
        try { server.emit("request", request, response); }
        catch (error) { failed(error); }
      });
    } catch (error) {
      console.error("Could not initialize BugGO API.", error.code ?? error.name);
      if (!response.headersSent) {
        response.writeHead(500, { "Content-Type": "application/json; charset=utf-8" });
        response.end(JSON.stringify({ error: "Có lỗi máy chủ. Vui lòng thử lại." }));
      }
    } finally {
      if(server&&disposeServer) {
        try { await disposeServer(server); }
        catch(error) { console.error("Could not close BugGO database connection.",error.code??error.name); }
      }
    }
  };
}

// One connection pool per invocation: never reuse a socket that may have been
// suspended by the serverless runtime. Queries within one request still share it.
// Keep the existing per-instance abuse limits across those request scopes.
const rateLimits=new Map();
export default createVercelHandler(()=>createBuggo({secure:true,rateLimits}),{
  disposeServer:server=>server.closeDatabase()
});
