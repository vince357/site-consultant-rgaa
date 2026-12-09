// Tests automatisés d'accessibilité sur le site généré (_site).
// - axe-core (règles WCAG 2.0 / 2.1 / 2.2 A et AA) en thème clair et sombre ;
// - absence de défilement horizontal à 320 px de large (critère RGAA 10.11).
// Ces tests ne remplacent pas un audit manuel : ils détectent seulement
// une partie des non-conformités.
import { createServer } from "node:http";
import { readFile, readdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { extname, join, relative, sep } from "node:path";
import { chromium } from "playwright";

const require = createRequire(import.meta.url);
const axeSource = await readFile(require.resolve("axe-core/axe.min.js"), "utf8");
const racine = new URL("../_site/", import.meta.url).pathname;

const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg" };

const serveur = createServer(async (req, res) => {
  let chemin = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (chemin.endsWith("/")) chemin += "index.html";
  try {
    const corps = await readFile(join(racine, chemin));
    res.writeHead(200, { "Content-Type": types[extname(chemin)] ?? "application/octet-stream" });
    res.end(corps);
  } catch {
    res.writeHead(404).end("Introuvable");
  }
});
await new Promise((ok) => serveur.listen(0, "127.0.0.1", ok));
const base = `http://127.0.0.1:${serveur.address().port}`;

async function pagesHtml(dossier) {
  const entrees = await readdir(dossier, { withFileTypes: true, recursive: true });
  return entrees
    .filter((e) => e.isFile() && e.name === "index.html")
    .map((e) => "/" + relative(racine, join(e.parentPath, e.name)).split(sep).join("/").replace(/index\.html$/, ""));
}

const pages = await pagesHtml(racine);
const navigateur = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
let erreurs = 0;

for (const theme of ["light", "dark"]) {
  const contexte = await navigateur.newContext({ colorScheme: theme });
  const page = await contexte.newPage();
  for (const url of pages) {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(base + url);
    await page.addScriptTag({ content: axeSource });
    const resultat = await page.evaluate(() =>
      window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] })
    );
    for (const v of resultat.violations) {
      erreurs++;
      console.error(`✗ [${theme}] ${url} — ${v.id} (${v.impact}) : ${v.help}`);
      for (const n of v.nodes) console.error(`    ${n.target.join(" ")}`);
    }

    await page.setViewportSize({ width: 320, height: 640 });
    const debordement = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (debordement > 0) {
      erreurs++;
      console.error(`✗ [${theme}] ${url} — défilement horizontal de ${debordement} px à 320 px de large`);
    }
  }
  await contexte.close();
}

await navigateur.close();
serveur.close();

if (erreurs) {
  console.error(`\n${erreurs} problème(s) détecté(s).`);
  process.exit(1);
}
console.log(`✓ ${pages.length} pages testées (thèmes clair et sombre) : aucune erreur automatique détectée.`);
