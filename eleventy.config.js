import { statSync } from "node:fs";
import { espacesInsecables, liensCriteres, tableauxDefilants } from "./scripts/espaces-insecables.js";

// Liens internes relatifs (« ../offre/ » plutôt que « /offre/ ») : le site
// fonctionne aussi bien à la racine d'un domaine (LWS) que dans un
// sous-dossier, par exemple http://localhost/~vince/site-consultant-rgaa/_site/
// sur un Mac. Exception : la page 404, servie par Apache à n'importe quelle
// adresse, garde des liens absolus.
function urlsRelatives(html, urlPage) {
  if (!urlPage || urlPage === "/404.html") return html;
  const profondeur = urlPage.replace(/[^/]*$/, "").split("/").length - 2;
  const prefixe = profondeur > 0 ? "../".repeat(profondeur) : "./";
  return html.replace(/(\s(?:href|src|action)=")\/(?!\/)/g, `$1${prefixe}`);
}

export default function (eleventyConfig) {
  // Adresse publique du site (fournie par le workflow de déploiement).
  eleventyConfig.addGlobalData("urlSite", (process.env.SITE_URL || "http://localhost:8080").replace(/\/$/, ""));

  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addPassthroughCopy("src/exemples/fichiers");
  // Hébergement LWS (Apache + PHP) : réglages du serveur et, seul code PHP,
  // le traitement de l'envoi du formulaire de contact (contact/envoi.php, qui
  // s'appuie sur prive/). Le dossier prive/ est fermé au Web par son .htaccess.
  eleventyConfig.addPassthroughCopy("src/.htaccess");
  eleventyConfig.addPassthroughCopy("src/prive");
  eleventyConfig.addPassthroughCopy("src/contact/envoi.php");
  eleventyConfig.ignores.add("src/prive/**");

  // Typographie française : espaces insécables avant « : ; ! ? » et dans « ».
  eleventyConfig.addTransform("espaces-insecables", function (contenu) {
    if (!this.page.outputPath?.endsWith(".html")) return contenu;
    return urlsRelatives(espacesInsecables(liensCriteres(tableauxDefilants(contenu))), this.page.url);
  });

  // Texte provisoire à remplacer : visible, repérable à l'œil et par recherche (« À compléter »).
  eleventyConfig.addShortcode("todo", (texte) =>
    `<span class="a-completer">[À compléter : ${texte}]</span>`
  );

  // Taille d'un fichier téléchargeable, en Ko (critère RGAA 13.3 : informer avant téléchargement).
  eleventyConfig.addFilter("tailleFichier", (chemin) => {
    const octets = statSync(new URL(`./src${chemin}`, import.meta.url)).size;
    return `${Math.max(1, Math.round(octets / 1024))} Ko`;
  });

  eleventyConfig.addFilter("origine", (url) => new URL(url).origin);
  eleventyConfig.addFilter("annee", () => new Date().getFullYear());

  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
