import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

export async function bundleBrowserModule(entry, basePath) {
  // Use the browser bundler already pinned through Vitest.
  const vitestRequire = createRequire(
    import.meta.resolve("vitest/package.json"),
  );
  const { build } = await import(
    pathToFileURL(vitestRequire.resolve("vite")).href
  );
  const result = await build({
    configFile: false,
    logLevel: "silent",
    define: { "process.env.NEXT_PUBLIC_BASE_PATH": JSON.stringify(basePath) },
    build: { write: false, lib: { entry, formats: ["es"] } },
  });
  const output = (Array.isArray(result) ? result : [result]).flatMap(
    ({ output }) => output,
  );
  const chunks = output.filter((item) => item.type === "chunk");
  assert.equal(chunks.length, 1);
  const [chunk] = chunks;
  assert.deepEqual(chunk.imports, []);
  assert.deepEqual(chunk.dynamicImports, []);
  for (const id of Object.keys(chunk.modules)) {
    assert.doesNotMatch(
      id,
      /ajv|\/lib\/dictionary\/(dataset|integrity|validation)\.ts/,
    );
  }

  const bytes = Buffer.from(chunk.code, "utf8");
  return {
    bytes,
    url: "data:text/javascript;base64," + bytes.toString("base64"),
  };
}
