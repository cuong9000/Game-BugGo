import { createBuggo } from "../server.mjs";

export function createVercelHandler(getServer) {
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
    try {
      const server = await getServer();
      server.emit("request", request, response);
    } catch (error) {
      console.error("Could not initialize BugGO API.", error.code ?? error.name);
      if (!response.headersSent) {
        response.writeHead(500, { "Content-Type": "application/json; charset=utf-8" });
        response.end(JSON.stringify({ error: "Có lỗi máy chủ. Vui lòng thử lại." }));
      }
    }
  };
}

let serverPromise;
export default createVercelHandler(() => {
  serverPromise ??= createBuggo({ secure: true }).catch(error => {
    serverPromise = undefined;
    throw error;
  });
  return serverPromise;
});
