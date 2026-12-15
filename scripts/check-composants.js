// Tests de comportement des composants (clavier, états ARIA), au navigateur.
// Chaque test vérifie un point du motif APG correspondant, puis axe-core est
// relancé sur l'état ouvert (modale ouverte, erreurs affichées…).
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { chromium } from "playwright";
import { demarrerServeur } from "./serveur.js";

const require = createRequire(import.meta.url);
const axeSource = await readFile(require.resolve("axe-core/axe.min.js"), "utf8");
const { base, fermer } = await demarrerServeur(new URL("../_site/", import.meta.url).pathname);
const navigateur = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});

let echecs = 0;
async function test(nom, options, corps) {
  // bypassCSP : la CSP du site interdit les scripts en ligne, dont l'injection d'axe-core.
  const contexte = await navigateur.newContext({ ...options, bypassCSP: true });
  const page = await contexte.newPage();
  const erreursJs = [];
  page.on("pageerror", (e) => erreursJs.push(e.message));
  try {
    await corps(page);
    if (erreursJs.length) throw new Error(`erreur JavaScript : ${erreursJs.join(" | ")}`);
    console.log(`✓ ${nom}`);
  } catch (e) {
    echecs++;
    console.error(`✗ ${nom}\n    ${e.message}`);
  } finally {
    await contexte.close();
  }
}

function verifier(condition, message) {
  if (!condition) throw new Error(message);
}

async function axe(page, contexte) {
  await page.addScriptTag({ content: axeSource });
  const { violations } = await page.evaluate(() =>
    window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] })
  );
  verifier(!violations.length, `axe (${contexte}) : ${violations.map((v) => `${v.id} ${v.nodes.map((n) => n.target).join(", ")}`).join(" ; ")}`);
}

const attr = (page, selecteur, nom) => page.locator(selecteur).first().getAttribute(nom);
const focusSur = (page) => page.evaluate(() => document.activeElement?.id || document.activeElement?.textContent.trim().slice(0, 40));

const grand = { viewport: { width: 1280, height: 900 } };
const mobile = { viewport: { width: 375, height: 800 } };

await test("Switch de thème : suit le système, puis le choix explicite (mémorisé)", { ...grand, colorScheme: "dark" }, async (page) => {
  await page.goto(base + "/");
  const sw = page.locator("[data-interrupteur-theme]");
  verifier((await sw.getAttribute("role")) === "switch", "role=switch attendu");
  verifier((await sw.getAttribute("aria-checked")) === "true", "système sombre : aria-checked doit valoir true");
  await sw.focus();
  await page.keyboard.press("Space");
  verifier((await sw.getAttribute("aria-checked")) === "false", "après Espace : aria-checked=false");
  verifier((await page.evaluate(() => document.documentElement.dataset.theme)) === "clair", "data-theme=clair attendu");
  await page.reload();
  verifier((await sw.getAttribute("aria-checked")) === "false", "le choix doit être conservé après rechargement");
  await page.keyboard.press("Tab");
  await sw.focus();
  await page.keyboard.press("Enter");
  verifier((await sw.getAttribute("aria-checked")) === "true", "après Entrée : aria-checked=true");
  await axe(page, "thème sombre choisi");
});

await test("Modale « Paramètres d'affichage » : ouverture, focus, Échap, retour du focus", grand, async (page) => {
  await page.goto(base + "/");
  const declencheur = page.locator(".pied [data-ouvre-dialogue]");
  await declencheur.focus();
  await page.keyboard.press("Enter");
  verifier(await page.locator("#parametres-affichage").evaluate((d) => d.open && d.matches(":modal")), "la fenêtre doit être ouverte en modale");
  verifier((await focusSur(page)) === "parametres-affichage-titre", "le focus doit être sur le titre de la fenêtre");
  await axe(page, "modale ouverte");
  // Le focus reste piégé dans la fenêtre : 10 tabulations ne doivent jamais en sortir.
  for (let i = 0; i < 10; i++) {
    await page.keyboard.press("Tab");
    const dedans = await page.evaluate(() => !document.activeElement || document.activeElement === document.body || !!document.activeElement.closest("dialog"));
    verifier(dedans, "le focus est sorti de la modale");
  }
  await page.locator("#taille-grande").check();
  verifier((await page.evaluate(() => document.documentElement.dataset.taille)) === "grande", "taille de texte non appliquée");
  await page.keyboard.press("Escape");
  verifier(!(await page.locator("#parametres-affichage").evaluate((d) => d.open)), "Échap doit fermer la fenêtre");
  verifier(await declencheur.evaluate((b) => b === document.activeElement), "le focus doit revenir sur le bouton d'ouverture");
});

await test("Menu mobile (disclosure) : bouton, aria-expanded, Échap", mobile, async (page) => {
  await page.goto(base + "/offre/");
  const bouton = page.locator(".navigation__bouton");
  verifier(await bouton.isVisible(), "le bouton Menu doit être visible sur mobile");
  verifier((await bouton.getAttribute("aria-expanded")) === "false", "menu fermé au chargement");
  verifier(!(await page.locator("#menu-principal").isVisible()), "liste masquée au chargement");
  await bouton.focus();
  await page.keyboard.press("Enter");
  verifier((await bouton.getAttribute("aria-expanded")) === "true", "aria-expanded=true après activation");
  verifier(await page.locator("#menu-principal").isVisible(), "liste visible après activation");
  await axe(page, "menu mobile ouvert");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Escape");
  verifier((await bouton.getAttribute("aria-expanded")) === "false", "Échap doit refermer le menu");
  verifier(await bouton.evaluate((b) => b === document.activeElement), "le focus doit revenir sur le bouton Menu");
});

await test("Menu sur grand écran : toujours visible, pas de bouton", grand, async (page) => {
  await page.goto(base + "/");
  verifier(!(await page.locator(".navigation__bouton").isVisible()), "le bouton Menu ne doit pas être visible");
  verifier(await page.locator("#menu-principal").isVisible(), "la liste doit être visible");
});

await test("Onglets : flèches, Début/Fin, un seul arrêt de tabulation", grand, async (page) => {
  await page.goto(base + "/offre/");
  const onglets = page.locator("[role='tab']");
  verifier((await onglets.count()) === 3, "3 onglets attendus");
  await onglets.first().focus();
  await page.keyboard.press("ArrowRight");
  verifier((await onglets.nth(1).getAttribute("aria-selected")) === "true", "→ doit sélectionner l'onglet 2");
  verifier(await page.locator("[role='tabpanel']").nth(1).isVisible(), "le panneau 2 doit être visible");
  verifier(!(await page.locator("[role='tabpanel']").first().isVisible()), "le panneau 1 doit être masqué");
  await page.keyboard.press("End");
  verifier((await onglets.nth(2).getAttribute("aria-selected")) === "true", "Fin doit sélectionner le dernier onglet");
  await page.keyboard.press("ArrowRight");
  verifier((await onglets.nth(0).getAttribute("aria-selected")) === "true", "→ sur le dernier doit revenir au premier");
  await page.keyboard.press("ArrowLeft");
  verifier((await onglets.nth(2).getAttribute("aria-selected")) === "true", "← sur le premier doit aller au dernier");
  await page.keyboard.press("Home");
  verifier((await onglets.nth(0).getAttribute("aria-selected")) === "true", "Début doit sélectionner le premier onglet");
  verifier((await onglets.evaluateAll((els) => els.filter((e) => e.tabIndex === 0).length)) === 1, "un seul onglet tabulable");
  await page.keyboard.press("Tab");
  verifier((await page.evaluate(() => document.activeElement.getAttribute("role"))) === "tabpanel", "Tab doit mener au panneau actif");
  await axe(page, "onglets");
});

await test("Accordéon : boutons dans les titres, aria-expanded, panneaux", grand, async (page) => {
  await page.goto(base + "/offre/");
  const boutons = page.locator(".accordeon h3 > button[aria-expanded]");
  verifier((await boutons.count()) === 5, "5 boutons d'accordéon attendus");
  verifier(!(await page.locator(".accordeon__panneau").first().isVisible()), "panneaux fermés au chargement");
  await boutons.first().focus();
  await page.keyboard.press("Enter");
  verifier((await boutons.first().getAttribute("aria-expanded")) === "true", "aria-expanded=true après Entrée");
  verifier(await page.locator(".accordeon__panneau").first().isVisible(), "panneau visible après Entrée");
  await page.keyboard.press("Space");
  verifier((await boutons.first().getAttribute("aria-expanded")) === "false", "Espace doit refermer");
  await boutons.nth(1).click();
  await axe(page, "accordéon ouvert");
});

await test("Formulaire de contact : erreurs liées aux champs, récapitulatif, focus", grand, async (page) => {
  await page.goto(base + "/contact/");
  await page.locator("#courriel").fill("pas-une-adresse");
  await page.locator("form [type='submit']").click();
  const recap = page.locator("[data-recapitulatif-erreurs]");
  verifier(await recap.isVisible(), "le récapitulatif des erreurs doit s'afficher");
  verifier((await recap.locator("li").count()) === 3, "3 erreurs attendues (nom, courriel, message)");
  verifier(await page.evaluate(() => document.activeElement.closest("[data-recapitulatif-erreurs]") !== null), "le focus doit aller au récapitulatif");
  verifier((await attr(page, "#courriel", "aria-invalid")) === "true", "aria-invalid sur le champ courriel");
  const description = await page.locator("#courriel").evaluate((c) => c.getAttribute("aria-describedby"));
  verifier(description.includes("courriel-erreur"), "le message d'erreur doit être relié au champ");
  const erreurCourriel = await page.locator("#courriel-erreur").textContent();
  verifier(erreurCourriel.includes("valide"), "message d'erreur explicite attendu");
  verifier(/Format attendu/.test(erreurCourriel) && /Exemple/.test(erreurCourriel), "le message doit donner le format attendu et un exemple (RGAA 11.11)");
  const erreurNom = await page.locator("#nom-erreur").textContent();
  verifier(/Format attendu/.test(erreurNom) && /Exemple/.test(erreurNom), "message du nom : format + exemple attendus");
  await axe(page, "erreurs affichées");
  await recap.locator("a").first().click();
  verifier((await focusSur(page)) === "nom", "le lien du récapitulatif doit placer le focus dans le champ");
  await page.locator("#nom").fill("Test");
  verifier((await attr(page, "#nom", "aria-invalid")) === null, "l'erreur doit disparaître une fois corrigée");
});

await test("Formulaire de contact : envoi HTML classique (POST) traité en PHP, puis page de confirmation", grand, async (page) => {
  let requete = null;
  page.on("request", (r) => { if (r.method() === "POST") requete = r; });
  await page.goto(base + "/contact/");
  await page.locator("#nom").fill("Camille Test");
  await page.locator("#courriel").fill("camille@example.org");
  await page.locator("#message").fill("Bonjour, ceci est un test.");
  await page.locator("form [type='submit']").click();
  await page.waitForURL("**/contact/merci/**");
  verifier(requete?.url().startsWith(base + "/contact/"), "un POST classique vers /contact/ est attendu");
  const donnees = new URLSearchParams(requete.postData());
  for (const [cle, valeur] of [["nom", "Camille Test"], ["email", "camille@example.org"], ["site_internet", ""]]) {
    verifier(donnees.get(cle) === valeur, `champ ${cle} : « ${donnees.get(cle)} » au lieu de « ${valeur} »`);
  }
  verifier(/^\d{10}\.[a-f0-9]{64}$/.test(donnees.get("jeton") ?? ""), "jeton anti-robots attendu");
  await axe(page, "page de confirmation");
});

await test("Formulaire de contact : fonctionne sans JavaScript (validation native)", { ...grand, javaScriptEnabled: false }, async (page) => {
  await page.goto(base + "/contact/");
  const valide = await page.locator("form").evaluate((f) => f.checkValidity());
  verifier(!valide, "le formulaire vide doit être bloqué par la validation native");
  verifier(await page.locator("#menu-principal").isVisible(), "le menu doit rester visible sans JavaScript");
});

await test("Formulaire de contact : validation par le serveur (PHP), erreurs accessibles et valeurs conservées", grand, async (page) => {
  // On contourne la validation du navigateur et le JavaScript du site pour
  // vérifier ce que renvoie le serveur seul.
  await page.route("**/assets/js/main.js", (route) => route.fulfill({ contentType: "text/javascript", body: "" }));
  await page.goto(base + "/contact/");
  await page.locator("form").evaluate((f) => (f.noValidate = true));
  await page.locator("#nom").fill("Camille Test");
  await page.locator("#courriel").fill("pas-une-adresse");
  await page.locator("#message").fill("Un message <b>avec</b> des « guillemets » & caractères spéciaux.");
  await page.locator("form [type='submit']").click();
  await page.waitForLoadState();
  verifier(/^Erreur – Contact/.test(await page.title()), `le titre doit signaler l'erreur : « ${await page.title()} »`);
  const recap = page.locator("[data-recapitulatif-erreurs]");
  verifier(await recap.isVisible(), "le récapitulatif des erreurs doit s'afficher");
  verifier((await recap.locator("li a[href='#courriel']").count()) === 1, "lien vers le champ en erreur attendu");
  verifier((await attr(page, "#courriel", "aria-invalid")) === "true", "aria-invalid sur le champ courriel");
  verifier((await attr(page, "#nom", "aria-invalid")) === null, "pas d'aria-invalid sur un champ correct");
  const erreur = await page.locator("#courriel-erreur").textContent();
  verifier(/valide/.test(erreur) && /Format attendu/.test(erreur) && /Exemple/.test(erreur), "erreur + format + exemple attendus (RGAA 11.11)");
  verifier((await page.locator("#nom").inputValue()) === "Camille Test", "la valeur du nom doit être conservée");
  verifier((await page.locator("#message").inputValue()).includes("<b>avec</b> des « guillemets » &"), "le message doit être conservé tel quel (et échappé)");
  verifier((await page.locator("main b").count()) === 0, "le HTML saisi ne doit pas être interprété");
  await axe(page, "erreurs renvoyées par le serveur");
});

await test("Formulaire de contact : avec JavaScript, le focus va au récapitulatif renvoyé par le serveur", grand, async (page) => {
  await page.goto(base + "/contact/");
  await Promise.all([
    page.waitForURL("**/contact/#formulaire"),
    page.locator("form").evaluate((f) => HTMLFormElement.prototype.submit.call(f)).catch(() => {}),
  ]);
  await page.waitForFunction(() => document.activeElement?.id === "titre-erreurs", null, { timeout: 3000 }).catch(() => {});
  verifier(await page.evaluate(() => document.activeElement?.id === "titre-erreurs"), "le focus doit être sur le titre du récapitulatif");
});

await test("Formulaire de contact : robots ignorés (champ piège), dossier privé inaccessible", grand, async (page) => {
  const html = await (await fetch(base + "/contact/")).text();
  const jeton = /name="jeton" value="([^"]+)"/.exec(html)[1];
  const reponse = await fetch(base + "/contact/", {
    method: "POST",
    redirect: "manual",
    body: new URLSearchParams({ jeton, nom: "Robot", email: "robot@example.org", message: "Achetez", site_internet: "https://spam.example" }),
  });
  verifier(reponse.status === 303 && reponse.headers.get("location") === "/contact/merci/", "le robot doit être redirigé comme si l'envoi avait réussi");
  const prive = await fetch(base + "/prive/contact.php");
  verifier(prive.status === 403, `prive/ doit être inaccessible (statut ${prive.status})`);
  const sansJeton = await (await fetch(base + "/contact/", { method: "POST", body: new URLSearchParams({ nom: "A", email: "a@example.org", message: "B" }) })).text();
  verifier(sansJeton.includes("n'a pas été envoyé") || sansJeton.includes("n&apos;a pas été envoyé"), "un envoi sans jeton valide doit être refusé avec un message");
});

await test("Paramètres d'affichage depuis les liens d'évitement (clavier)", grand, async (page) => {
  await page.goto(base + "/");
  await page.keyboard.press("Tab");
  verifier((await focusSur(page)) === "Aller au contenu", "le premier arrêt de tabulation doit être « Aller au contenu »");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  const bouton = page.locator(".liens-evitement button");
  verifier(await bouton.evaluate((b) => b === document.activeElement), "3e arrêt : bouton « Paramètres d'affichage »");
  verifier(await bouton.isVisible(), "le bouton doit être visible quand il a le focus");
  await page.keyboard.press("Enter");
  verifier(await page.locator("#parametres-affichage").evaluate((d) => d.open), "la fenêtre doit s'ouvrir");
  await page.keyboard.press("Escape");
  verifier(await bouton.evaluate((b) => b === document.activeElement), "le focus doit revenir sur le lien d'évitement");
});

await test("Texte des boutons et champs : suit la taille choisie", grand, async (page) => {
  await page.goto(base + "/contact/");
  for (const taille of ["", "grande", "tres-grande"]) {
    await page.evaluate((t) => (t ? (document.documentElement.dataset.taille = t) : delete document.documentElement.dataset.taille), taille);
    const [texte, bouton, champ] = await page.evaluate(() =>
      [".chapo + h2 ~ p, .formulaire__aide", "form [type='submit']", "#nom"].map((s) => parseFloat(getComputedStyle(document.querySelector(s)).fontSize))
    );
    verifier(bouton === texte && champ === texte, `taille « ${taille || "normale"} » : texte ${texte}px, bouton ${bouton}px, champ ${champ}px`);
  }
});

await test("Modale à 320 px, texte très grand et espacement augmenté : pas de défilement horizontal", { viewport: { width: 320, height: 640 } }, async (page) => {
  await page.goto(base + "/");
  await page.evaluate(() => localStorage.setItem("preferences-affichage", JSON.stringify({ taille: "tres-grande", espacement: "augmente" })));
  await page.reload();
  await page.locator(".pied [data-ouvre-dialogue]").click();
  const debordement = await page.locator("#parametres-affichage").evaluate((d) => d.scrollWidth - d.clientWidth);
  verifier(debordement <= 0, `la modale déborde de ${debordement} px`);
  const largeur = await page.locator("#parametres-affichage").evaluate((d) => d.getBoundingClientRect().width);
  verifier(largeur === 320, `la modale doit occuper toute la largeur (${largeur} px)`);
  await page.keyboard.press("Escape");
  for (const url of ["/", "/offre/", "/methode/", "/contact/", "/exemples/", "/exemples/grille-audit/", "/exemples/rapport-audit/", "/exemples/declaration-accessibilite/", "/exemples/schema-pluriannuel/"]) {
    await page.goto(base + url);
    const d = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    verifier(d <= 0, `${url} : défilement horizontal de ${d} px`);
  }
});

await test("Espaces insécables avant les deux-points et les ponctuations doubles", grand, async (page) => {
  await page.goto(base + "/offre/");
  const texte = await page.locator("main").innerText();
  const fautes = texte.match(/.{0,20} [:;!?»]/g) ?? [];
  verifier(!fautes.length, `espaces ordinaires trouvées : ${fautes.slice(0, 3).join(" | ")}`);
});

await test("Grille d'audit : accordéon des 13 thématiques, statuts en toutes lettres", grand, async (page) => {
  await page.goto(base + "/exemples/grille-audit/");
  const boutons = page.locator(".accordeon button[aria-expanded]");
  verifier((await boutons.count()) === 13, "13 thématiques attendues");
  await boutons.first().click();
  verifier((await page.locator(".accordeon__panneau").first().locator(".statut").count()) === 9, "9 critères dans la thématique Images");
  await axe(page, "grille dépliée");
  const lien = page.locator(".telechargements a");
  verifier(/XLSX, \d+\u00a0Ko/.test(await lien.innerText()), "le lien doit indiquer le format et le poids");
});

await test("Adresse électronique : absente du HTML, affichée à la demande et focalisée", grand, async (page) => {
  const reponse = await page.goto(base + "/contact/");
  const html = await reponse.text();
  verifier(!/@gmail|mailto:/i.test(html), "l'adresse ne doit pas figurer en clair dans le HTML");
  const bouton = page.locator(".coordonnees [data-courriel-bouton]");
  verifier(await bouton.isVisible(), "le bouton d'affichage doit être visible avec JavaScript");
  await bouton.focus();
  await page.keyboard.press("Enter");
  const lien = page.locator(".coordonnees [data-courriel] a[href^='mailto:']");
  verifier((await lien.count()) === 1, "un lien mailto doit remplacer le bouton");
  verifier(await lien.evaluate((a) => a === document.activeElement), "le focus doit aller sur le lien");
  verifier(/^mailto:[^@\s]+@[^@\s]+\.[a-z]+$/.test(await lien.getAttribute("href")), "adresse décodée valide");
  await axe(page, "adresse affichée");
});

await test("Adresse électronique sans JavaScript : renvoi vers le formulaire", { ...grand, javaScriptEnabled: false }, async (page) => {
  await page.goto(base + "/mentions-legales/");
  verifier(await page.locator("[data-courriel-repli] a[href$='/contact/']").isVisible(), "texte de repli avec lien vers le formulaire attendu");
  verifier(!(await page.locator("[data-courriel-bouton]").isVisible()), "le bouton ne doit pas s'afficher sans JavaScript");
});

await test("Critères RGAA : liens vers la documentation officielle", grand, async (page) => {
  await page.goto(base + "/exemples/grille-audit/");
  const lien = page.locator("a[href='https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/#1.1']").first();
  verifier((await lien.count()) === 1 && /Critère 1\.1/.test(await lien.innerText()), "le critère 1.1 doit renvoyer à sa fiche officielle");
  await page.goto(base + "/exemples/rapport-audit/");
  verifier((await page.locator("a[href*='criteres-et-tests/#']").count()) >= 21, "chaque non-conformité du rapport doit renvoyer à sa fiche");
  verifier((await page.locator("h2 a, h3 a, h4 a, button a").count()) === 0, "pas de lien dans les titres ni les boutons");
});

await navigateur.close();
fermer();

if (echecs) {
  console.error(`\n${echecs} test(s) de composant en échec.`);
  process.exit(1);
}
console.log("✓ Tous les tests de composants passent.");
