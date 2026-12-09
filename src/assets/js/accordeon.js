// Accordéon : motif APG « Accordion ».
// Balisage de départ (lisible sans JavaScript) :
//   <div data-accordeon>
//     <h3>Question</h3><div>Réponse</div> …
//   </div>
// Le script place un <button aria-expanded aria-controls> dans chaque titre et
// masque les panneaux (role="region" + aria-labelledby). Chaque section s'ouvre
// indépendamment ; Entrée et Espace sont gérés nativement par le bouton.

let compteur = 0;

export function initAccordeons() {
  for (const accordeon of document.querySelectorAll("[data-accordeon]")) {
    const prefixe = `accordeon-${++compteur}`;
    const titres = [...accordeon.querySelectorAll(":scope > h2, :scope > h3, :scope > h4")];

    titres.forEach((titre, i) => {
      const panneau = titre.nextElementSibling;
      if (!panneau) return;

      const bouton = document.createElement("button");
      bouton.type = "button";
      bouton.id = `${prefixe}-bouton-${i}`;
      bouton.className = "accordeon__bouton";
      bouton.setAttribute("aria-expanded", "false");
      bouton.setAttribute("aria-controls", `${prefixe}-panneau-${i}`);
      bouton.append(...titre.childNodes);
      bouton.insertAdjacentHTML(
        "beforeend",
        '<svg class="accordeon__icone" aria-hidden="true" focusable="false" width="16" height="16" viewBox="0 0 16 16"><path d="M3 6l5 5 5-5" stroke="currentColor" stroke-width="2" fill="none"/></svg>'
      );
      titre.append(bouton);

      panneau.id = `${prefixe}-panneau-${i}`;
      panneau.className = "accordeon__panneau";
      panneau.setAttribute("role", "region");
      panneau.setAttribute("aria-labelledby", bouton.id);
      panneau.hidden = true;

      bouton.addEventListener("click", () => {
        const ouvert = bouton.getAttribute("aria-expanded") === "true";
        bouton.setAttribute("aria-expanded", String(!ouvert));
        panneau.hidden = ouvert;
      });
    });

    accordeon.classList.add("accordeon--actif");
  }
}
