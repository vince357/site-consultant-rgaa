import { statSync } from "node:fs";
import { HtmlBasePlugin } from "@11ty/eleventy";
import { espacesInsecables, liensCriteres, tableauxDefilants } from "./scripts/espaces-insecables.js";

export default function (eleventyConfig) {
  // Sur GitHub Pages sans domaine personnalisé, le site est servi dans un
  // sous-dossier (/site-consultant-rgaa/). Le workflow de déploiement fournit
  // ce préfixe et l'adresse publique ; en local, le site est servi à la racine.
  eleventyConfig.addPlugin(HtmlBasePlugin);
  eleventyConfig.addGlobalData("urlSite", (process.env.SITE_URL || "http://localhost:8080").replace(/\/$/, ""));

  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addPassthroughCopy("src/exemples/fichiers");

  // Typographie française : espaces insécables avant « : ; ! ? » et dans « ».
  eleventyConfig.addTransform("espaces-insecables", function (contenu) {
    return this.page.outputPath?.endsWith(".html") ? espacesInsecables(liensCriteres(tableauxDefilants(contenu))) : contenu;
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
    pathPrefix: process.env.PATH_PREFIX || "/",
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
