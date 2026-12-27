// The manual Amplify export has no Next.js server. Compile the same pure URL
// mapper into the static entry, without embedding a product list or an order.
import ts from "typescript";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const folder = process.argv[2];
if (!folder) throw new Error("Specify an output directory outside public/");
const source = await readFile(new URL("../src/member.ts", import.meta.url), "utf8");
const {outputText, diagnostics} = ts.transpileModule(source, {
  compilerOptions: {module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020},
  reportDiagnostics: true
});
if (diagnostics?.length) throw new Error("Could not compile Member navigation");
const entry = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex,nofollow">
  <meta name="referrer" content="no-referrer">
  <title>Retail | Crays Store</title>
  <style>body{background:#f5f1ea;color:#151515;font:1rem/1.5 system-ui;margin:10vh 8vw}a{color:#ae0036}</style>
</head>
<body>
  <main>
    <h1>Crays Retail</h1>
    <p role="status">Opening your product in Member…</p>
    <a href="/shop">Browse Retail</a>
    <noscript>Enable JavaScript to open the product directly.</noscript>
  </main>
  <script type="module">
${outputText}
const match = /^\\/shop\\/([^/]+)\\/?$/.exec(location.pathname);
const destination = match && memberProduct(match[1]);
if (location.pathname === "/shop/" || location.pathname === "/shop") {
  location.replace("/retail");
} else if (destination) {
  document.querySelector("a").href = destination;
  document.querySelector("a").textContent = "Continue to product";
  location.replace(destination);
} else {
  document.querySelector("[role=status]").textContent = "This product link is not valid.";
}
  </script>
</body>
</html>`;
await mkdir(folder, {recursive:true});
await writeFile(join(folder, "retail-entry.html"), entry);
