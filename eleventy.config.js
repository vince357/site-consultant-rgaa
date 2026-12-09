export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  // Seuls fichiers dynamiques : traitement du formulaire de contact (PHP).
  eleventyConfig.addPassthroughCopy("src/contact.php");
  eleventyConfig.addPassthroughCopy("src/contact-config.php");
  eleventyConfig.addPassthroughCopy("src/.htaccess");

  // Texte provisoire à remplacer : visible, repérable à l'œil et par recherche (« À compléter »).
  eleventyConfig.addShortcode("todo", (texte) =>
    `<span class="a-completer">[À compléter : ${texte}]</span>`
  );

  eleventyConfig.addFilter("annee", () => new Date().getFullYear());

  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
