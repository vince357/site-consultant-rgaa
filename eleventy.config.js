import { statSync } from "node:fs";
import { espacesInsecables, liensCriteres, tableauxDefilants } from "./scripts/espaces-insecables.js";

export default function (eleventyConfig) {
  // Adresse publique du site (fournie par le workflow de déploiement).
  eleventyConfig.addGlobalData("urlSite", (process.env.SITE_URL || "http://localhost:8080").replace(/\/$/, ""));

  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addPassthroughCopy("src/exemples/fichiers");
  // Hébergement LWS (Apache + PHP) : réglages du serveur et traitement du
  // formulaire de contact. Le dossier prive/ est fermé au Web par son .htaccess.
  eleventyConfig.addPassthroughCopy("src/.htaccess");
  eleventyConfig.addPassthroughCopy("src/prive");
  eleventyConfig.ignores.add("src/prive/**");

  // Typographie française : espaces insécables avant « : ; ! ? » et dans « ».
  // Les blocs PHP (<?php … ?>, <?= … ?>) sont mis de côté pendant ces
  // retouches, pour que leur code ne soit jamais modifié.
  eleventyConfig.addTransform("espaces-insecables", function (contenu) {
    if (!/\.(html|php)$/.test(this.page.outputPath || "")) return contenu;
    const blocsPhp = [];
    const sansPhp = contenu.replace(/<\?(?:php|=)[\s\S]*?\?>/g, (bloc) => `\u0000${blocsPhp.push(bloc) - 1}\u0000`);
    return espacesInsecables(liensCriteres(tableauxDefilants(sansPhp))).replace(/\u0000(\d+)\u0000/g, (_, i) => blocsPhp[i]);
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
