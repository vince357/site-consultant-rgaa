import { HtmlBasePlugin } from "@11ty/eleventy";

export default function (eleventyConfig) {
  // Sur GitHub Pages sans domaine personnalisé, le site est servi dans un
  // sous-dossier (/site-consultant-rgaa/). Le workflow de déploiement fournit
  // ce préfixe et l'adresse publique ; en local, le site est servi à la racine.
  eleventyConfig.addPlugin(HtmlBasePlugin);
  eleventyConfig.addGlobalData("urlSite", (process.env.SITE_URL || "http://localhost:8080").replace(/\/$/, ""));

  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });

  // Texte provisoire à remplacer : visible, repérable à l'œil et par recherche (« À compléter »).
  eleventyConfig.addShortcode("todo", (texte) =>
    `<span class="a-completer">[À compléter : ${texte}]</span>`
  );

  eleventyConfig.addFilter("origine", (url) => new URL(url).origin);
  eleventyConfig.addFilter("annee", () => new Date().getFullYear());

  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    pathPrefix: process.env.PATH_PREFIX || "/",
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
