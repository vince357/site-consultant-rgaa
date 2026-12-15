// Tests automatisés d'accessibilité sur le site généré (_site).
// - axe-core (règles WCAG 2.0 / 2.1 / 2.2 A et AA) en thème clair et sombre ;
// - absence de défilement horizontal à 320 px de large (critère RGAA 10.11) ;
// - validation HTML des pages produites par PHP (formulaire vide et avec erreurs),
//   que « npm run lint:html » ne peut pas vérifier sur les fichiers .php.
// Ces tests ne remplacent pas un audit manuel : ils détectent seulement
// une partie des non-conformités.
import { readFile, readdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { join, relative, sep } from "node:path";
import { HtmlValidate } from "html-validate";
import { chromium } from "playwright";
import { demarrerServeur } from "./serveur.js";

const require = createRequire(import.meta.url);
const axeSource = await readFile(require.resolve("axe-core/axe.min.js"), "utf8");
const racine = new URL("../_site/", import.meta.url).pathname;

const { base, fermer } = await demarrerServeur(racine);

async function pagesHtml(dossier) {
  const entrees = await readdir(dossier, { withFileTypes: true, recursive: true });
  return entrees
    .filter((e) => e.isFile() && (e.name === "index.html" || e.name === "index.php") && !e.parentPath.includes(`${sep}prive`))
    .map((e) => "/" + relative(racine, join(e.parentPath, e.name)).split(sep).join("/").replace(/index\.(html|php)$/, ""));
}

const pages = await pagesHtml(racine);
let erreurs = 0;

// Validation HTML des pages PHP, telles que le serveur les envoie.
const validateur = new HtmlValidate();
const contact = await (await fetch(base + "/contact/")).text();
const jeton = /name="jeton" value="([^"]+)"/.exec(contact)?.[1] ?? "";
const pagesPhp = {
  "/contact/ (vide)": contact,
  "/contact/ (avec erreurs)": await (await fetch(base + "/contact/", { method: "POST", body: new URLSearchParams({ jeton, nom: "", email: "x", message: "" }) })).text(),
};
for (const [nom, html] of Object.entries(pagesPhp)) {
  if (html.includes("<?")) {
    erreurs++;
    console.error(`✗ ${nom} — du code PHP n'a pas été exécuté`);
  }
  const rapport = await validateur.validateString(html, "page.html");
  for (const resultat of rapport.results) {
    for (const m of resultat.messages) {
      erreurs++;
      console.error(`✗ ${nom} — html-validate ${m.ruleId} (ligne ${m.line}) : ${m.message}`);
    }
  }
}

const navigateur = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});

for (const theme of ["light", "dark"]) {
  const contexte = await navigateur.newContext({ colorScheme: theme, bypassCSP: true });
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
fermer();

if (erreurs) {
  console.error(`\n${erreurs} problème(s) détecté(s).`);
  process.exit(1);
}
console.log(`✓ ${pages.length} pages testées (thèmes clair et sombre) : aucune erreur automatique détectée.`);
