// Adresse électronique protégée contre la collecte automatique.
// L'adresse n'est jamais écrite en clair dans le HTML : elle est inversée puis
// encodée en base64 (site.json > courrielEncode). Elle n'est reconstituée
// qu'après une action volontaire (bouton), puis remplacée par un lien mailto
// qui reçoit le focus. Sans JavaScript, un texte renvoie vers le formulaire.

function decoder(code) {
  return [...atob(code)].reverse().join("");
}

export function initCourriels() {
  document.querySelectorAll("[data-courriel]").forEach((conteneur) => {
    const bouton = conteneur.querySelector("[data-courriel-bouton]");
    const repli = conteneur.querySelector("[data-courriel-repli]");
    if (!bouton) return;
    bouton.hidden = false;
    if (repli) repli.hidden = true;
    bouton.addEventListener("click", () => {
      const adresse = decoder(conteneur.dataset.courriel);
      const lien = document.createElement("a");
      lien.href = `mailto:${adresse}`;
      lien.textContent = adresse;
      bouton.replaceWith(lien);
      lien.focus();
    });
  });
}
