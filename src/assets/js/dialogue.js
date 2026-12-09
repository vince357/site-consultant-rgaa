// Fenêtres modales : motif APG « Dialog (Modal) » sur l'élément natif <dialog>.
// showModal() rend le reste de la page inerte et gère Échap ; ce script ajoute :
// - le focus sur le titre de la fenêtre à l'ouverture (contenu introductif) ;
// - le retour du focus sur l'élément déclencheur à la fermeture ;
// - la fermeture par clic sur le fond (en plus du bouton « Fermer » et d'Échap).

export function initDialogues() {
  for (const declencheur of document.querySelectorAll("[data-ouvre-dialogue]")) {
    const dialogue = document.getElementById(declencheur.dataset.ouvreDialogue);
    if (!(dialogue instanceof HTMLDialogElement)) continue;
    declencheur.hidden = false;
    declencheur.addEventListener("click", () => ouvrir(dialogue, declencheur));
  }

  for (const dialogue of document.querySelectorAll("dialog")) {
    for (const bouton of dialogue.querySelectorAll("[data-ferme-dialogue]")) {
      bouton.addEventListener("click", () => dialogue.close());
    }
    dialogue.addEventListener("click", (evenement) => {
      if (evenement.target === dialogue) dialogue.close();
    });
  }
}

function ouvrir(dialogue, declencheur) {
  dialogue.showModal();
  const titre = dialogue.querySelector("[id][tabindex='-1']");
  (titre ?? dialogue).focus();
  dialogue.addEventListener("close", () => declencheur.focus(), { once: true });
}
