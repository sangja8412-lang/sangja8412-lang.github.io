// 하루약(yak-schedule) MCP 서버 — Node.js HTTP 래퍼
// worker.bundle.mjs(Cloudflare Worker 형식)의 fetch 핸들러를 Node HTTP 위에서 그대로 돌린다.
// 경로는 번들과 같은 규칙을 쓴다: POST /mcp (Streamable HTTP), GET /health, POST /plan, 그 외 404.
import http from "node:http";
import { Readable } from "node:stream";
import worker from "./worker.bundle.mjs";

const PORT = Number(process.env.PORT || 8000);
const HOST = "0.0.0.0";
const HOSTNAME = process.env.PUBLIC_HOST || `localhost:${PORT}`;

function toRequest(req) {
  const url = new URL(req.url || "/", `http://${req.headers.host || HOSTNAME}`);
  const headers = new Headers();
  for (const [k, v] of Object.entries(req.headers)) {
    if (Array.isArray(v)) v.forEach((x) => headers.append(k, x));
    else if (v !== undefined) headers.set(k, String(v));
  }
  const method = req.method || "GET";
  const hasBody = method !== "GET" && method !== "HEAD";
  return new Request(url, {
    method,
    headers,
    body: hasBody ? Readable.toWeb(req) : undefined,
    duplex: hasBody ? "half" : undefined,
  });
}

async function writeResponse(res, response) {
  const headers = {};
  response.headers.forEach((value, key) => {
    if (key.toLowerCase() === "set-cookie") return;
    headers[key] = value;
  });
  res.writeHead(response.status, headers);
  if (!response.body) {
    res.end();
    return;
  }
  Readable.fromWeb(response.body).pipe(res);
}

const server = http.createServer(async (req, res) => {
  try {
    const request = toRequest(req);
    const response = await worker.fetch(request, process.env, {});
    await writeResponse(res, response);
  } catch (err) {
    console.error("request failed", err);
    if (!res.headersSent) res.writeHead(500, { "content-type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ ok: false, error: err && err.message ? err.message : "error" }));
  }
});

server.listen(PORT, HOST, () => {
  console.log(`yak-schedule MCP server listening on http://${HOST}:${PORT} (POST /mcp, GET /health)`);
});

for (const signal of ["SIGTERM", "SIGINT"]) {
  process.on(signal, () => {
    console.log(`${signal} received, closing server`);
    server.close(() => process.exit(0));
  });
}
