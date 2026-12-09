// Onglets : motif APG « Tabs » avec activation automatique.
// Balisage de départ (lisible sans JavaScript) :
//   <div data-onglets>
//     <section><h3>Titre</h3>…contenu…</section> …
//   </div>
// Le script crée la liste d'onglets (role="tablist"/"tab"), transforme chaque
// section en panneau (role="tabpanel") et gère le clavier :
// flèches gauche/droite (en boucle), Début/Fin ; un seul onglet est tabulable.

let compteur = 0;

export function initOnglets() {
  for (const conteneur of document.querySelectorAll("[data-onglets]")) {
    const sections = [...conteneur.children].filter((el) => el.matches("section"));
    if (sections.length < 2) continue;
    const prefixe = `onglets-${++compteur}`;

    const liste = document.createElement("div");
    liste.setAttribute("role", "tablist");
    if (conteneur.dataset.onglets) liste.setAttribute("aria-label", conteneur.dataset.onglets);
    liste.className = "onglets__liste";

    const onglets = sections.map((section, i) => {
      const titre = section.querySelector("h2, h3, h4");
      const onglet = document.createElement("button");
      onglet.type = "button";
      onglet.id = `${prefixe}-onglet-${i}`;
      onglet.className = "onglets__onglet";
      onglet.setAttribute("role", "tab");
      onglet.setAttribute("aria-controls", `${prefixe}-panneau-${i}`);
      onglet.textContent = titre?.textContent.trim() ?? `Onglet ${i + 1}`;

      section.id = `${prefixe}-panneau-${i}`;
      section.className = "onglets__panneau";
      section.setAttribute("role", "tabpanel");
      section.setAttribute("aria-labelledby", onglet.id);
      section.tabIndex = 0;
      // Le titre est repris par l'onglet : on le masque visuellement mais on le
      // garde pour la structure de titres lue par les technologies d'assistance.
      titre?.classList.add("sr-only");

      liste.append(onglet);
      return onglet;
    });

    const selectionner = (index, focus = true) => {
      onglets.forEach((onglet, i) => {
        const actif = i === index;
        onglet.setAttribute("aria-selected", String(actif));
        onglet.tabIndex = actif ? 0 : -1;
        sections[i].hidden = !actif;
      });
      if (focus) onglets[index].focus();
    };

    liste.addEventListener("click", (evenement) => {
      const index = onglets.indexOf(evenement.target.closest("[role='tab']"));
      if (index >= 0) selectionner(index);
    });

    liste.addEventListener("keydown", (evenement) => {
      const actuel = onglets.indexOf(document.activeElement);
      const dernier = onglets.length - 1;
      const cible = {
        ArrowRight: actuel === dernier ? 0 : actuel + 1,
        ArrowLeft: actuel === 0 ? dernier : actuel - 1,
        Home: 0,
        End: dernier,
      }[evenement.key];
      if (cible === undefined) return;
      evenement.preventDefault();
      selectionner(cible);
    });

    conteneur.prepend(liste);
    conteneur.classList.add("onglets--actif");
    selectionner(0, false);
  }
}
