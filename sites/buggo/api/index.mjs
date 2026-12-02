import { createBuggo } from "../server.mjs";

const server = createBuggo({ database: ":memory:", secure: true });

export default function handler(request, response) {
  const url = new URL(request.url, "http://localhost");
  const route = url.searchParams.get("_route");
  if (!route || !/^[a-z-]+$/.test(route)) {
    response.writeHead(404, { "Content-Type": "application/json; charset=utf-8" });
    response.end(JSON.stringify({ error: "Not found." }));
    return;
  }

  url.searchParams.delete("_route");
  request.url = `/api/${route}${url.search}`;
  server.emit("request", request, response);
}
