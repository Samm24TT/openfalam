import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, resolve, sep } from "node:path";

const root = resolve("out");
const prefix = "/openfalam/";
const contentTypes = {
  ".css": "text/css",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".json": "application/json",
  ".txt": "text/plain; charset=utf-8",
};

createServer(async (request, response) => {
  const { pathname } = new URL(request.url, "http://127.0.0.1");
  const asset = pathname.endsWith("/") ? `${pathname}index.html` : pathname;
  const file = resolve(root, asset.slice(prefix.length));

  if (!pathname.startsWith(prefix) || !file.startsWith(`${root}${sep}`)) {
    response.writeHead(404).end();
    return;
  }

  try {
    const body = await readFile(file);
    response
      .writeHead(200, {
        "Content-Type":
          contentTypes[extname(file)] ?? "application/octet-stream",
      })
      .end(body);
  } catch (error) {
    response.writeHead(error.code === "ENOENT" ? 404 : 500).end();
  }
}).listen(Number(process.argv[2]), "127.0.0.1");
