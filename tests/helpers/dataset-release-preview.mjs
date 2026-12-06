import { once } from "node:events";
import { createServer } from "node:http";

// Chromium's native download can bypass Playwright request interception.
// Serve fixture bytes on an isolated loopback origin outside the export.
export async function startDatasetReleasePreview(
  baseURL,
  { artifactPath, artifact, releasedMarkup },
) {
  const upstream = new URL(baseURL);
  const datasetURL = new URL("dataset/", upstream);
  const downloadPath = new URL(artifactPath.slice(1), upstream).pathname;
  const markup = await fetch(datasetURL);
  if (!markup.ok) throw new Error("Unable to fetch the exported dataset page");
  const html = await markup.text();
  const original =
    /<section aria-labelledby="download-heading"[\s\S]*?<\/section>/;
  if (!original.test(html)) throw new Error("Missing dataset download section");
  const preview = html.replace(original, () => releasedMarkup);

  const server = createServer(async (request, response) => {
    const { pathname } = new URL(request.url, upstream);
    if (pathname === datasetURL.pathname) {
      response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      response.end(preview);
    } else if (pathname === downloadPath) {
      response.writeHead(200, {
        "Content-Type": "application/json; charset=utf-8",
      });
      response.end(artifact);
    } else if (pathname.startsWith(upstream.pathname + "_next/static/")) {
      try {
        const assetURL = new URL(upstream);
        assetURL.pathname = pathname;
        const asset = await fetch(assetURL);
        response.writeHead(asset.status, {
          "Content-Type":
            asset.headers.get("content-type") ?? "application/octet-stream",
        });
        response.end(Buffer.from(await asset.arrayBuffer()));
      } catch {
        response.writeHead(502).end();
      }
    } else {
      response.writeHead(404).end();
    }
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  return {
    url: `http://127.0.0.1:${server.address().port}${datasetURL.pathname}`,
    close: () =>
      new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve(undefined)));
      }),
  };
}
