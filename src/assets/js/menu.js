// Menu principal : motif APG « Disclosure Navigation Menu ».
// Sur petit écran, un bouton « Menu » (aria-expanded + aria-controls) affiche
// ou masque la liste de liens. Échap referme le menu et rend le focus au bouton.
// Sur grand écran, ou sans JavaScript, la liste est toujours visible.

const petitEcran = window.matchMedia("(max-width: 47.99em)");

export function initMenu() {
  const nav = document.querySelector(".navigation");
  const bouton = nav?.querySelector(".navigation__bouton");
  const liste = nav?.querySelector(".navigation__liste");
  if (!bouton || !liste) return;

  const basculer = (ouvert) => {
    bouton.setAttribute("aria-expanded", String(ouvert));
    liste.hidden = !ouvert;
  };

  const adapter = () => {
    bouton.hidden = !petitEcran.matches;
    basculer(!petitEcran.matches);
  };

  bouton.addEventListener("click", () => basculer(bouton.getAttribute("aria-expanded") !== "true"));

  nav.addEventListener("keydown", (evenement) => {
    if (evenement.key === "Escape" && petitEcran.matches && bouton.getAttribute("aria-expanded") === "true") {
      basculer(false);
      bouton.focus();
    }
  });

  // Fermer le menu quand le focus le quitte (tabulation au-delà du dernier lien).
  nav.addEventListener("focusout", (evenement) => {
    if (petitEcran.matches && !nav.contains(evenement.relatedTarget) && evenement.relatedTarget) basculer(false);
  });

  petitEcran.addEventListener("change", adapter);
  adapter();
}
