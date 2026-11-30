import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { transform } from "esbuild";

const directory = fileURLToPath(new URL("../dist/react/", import.meta.url));
for (const file of await readdir(directory)) {
  if (!file.endsWith(".js")) continue;
  const path = join(directory, file);
  const source = await readFile(path, "utf8");
  const { code } = await transform(source, {
    loader: "js",
    format: "esm",
    target: "es2022",
    minify: true,
    legalComments: "none",
  });
  await writeFile(path, code);
  console.log(`Minified ${file}: ${Math.round(source.length / 1024)} KB → ${Math.round(code.length / 1024)} KB`);
}
