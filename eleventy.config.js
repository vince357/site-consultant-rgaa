export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });

  // Texte provisoire à remplacer : visible, repérable à l'œil et par recherche (« À compléter »).
  eleventyConfig.addShortcode("todo", (texte) =>
    `<span class="a-completer">[À compléter : ${texte}]</span>`
  );

  eleventyConfig.addFilter("origine", (url) => new URL(url).origin);

  eleventyConfig.addFilter("annee", () => new Date().getFullYear());

  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
