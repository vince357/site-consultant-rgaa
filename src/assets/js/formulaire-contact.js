// Formulaire de contact : validation accessible avant l'envoi.
// L'envoi reste un envoi HTML classique (POST + rechargement de page) vers
// /contact/ : le serveur (PHP) valide à nouveau, envoie le message puis
// redirige vers /contact/merci/, ou réaffiche la page avec les erreurs.
// - Sans JavaScript : validation native du navigateur, puis validation serveur.
// - Avec JavaScript : messages d'erreur liés à chaque champ (aria-describedby
//   + aria-invalid), récapitulatif des erreurs avec liens vers les champs et
//   focus sur ce récapitulatif ; si tout est valide, l'envoi se fait normalement.

// RGAA 11.11 : chaque message indique l'erreur, puis le format attendu et un
// exemple (attributs data-format et data-exemple portés par le champ).
function formatEtExemple(champ) {
  const { format, exemple } = champ.dataset;
  const morceaux = [];
  if (format) morceaux.push(`Format attendu : ${format}.`);
  if (exemple) morceaux.push(`Exemple : ${exemple}.`);
  return morceaux.length ? ` ${morceaux.join(" ")}` : "";
}

function libelleDe(champ) {
  const label = champ.labels?.[0];
  return (label?.dataset.libelle || label?.textContent || champ.name).replace("*", "").trim();
}

function messageErreur(champ) {
  let erreur = champ.validationMessage;
  if (champ.validity.valueMissing) erreur = `Le champ « ${libelleDe(champ)} » est obligatoire et n'est pas renseigné.`;
  else if (champ.validity.typeMismatch) erreur = `L'adresse électronique saisie n'est pas valide.`;
  else if (champ.validity.tooLong) erreur = `Le champ « ${libelleDe(champ)} » est trop long.`;
  return erreur + formatEtExemple(champ);
}

function afficherErreurChamp(champ, message) {
  const zone = document.getElementById(`${champ.id}-erreur`);
  if (!zone) return;
  zone.textContent = message ?? "";
  zone.hidden = !message;
  if (message) champ.setAttribute("aria-invalid", "true");
  else champ.removeAttribute("aria-invalid");
}

export function initFormulaireContact() {
  const formulaire = document.querySelector("[data-formulaire-contact]");
  if (!formulaire) return;
  const recapitulatif = formulaire.querySelector("[data-recapitulatif-erreurs]");
  formulaire.noValidate = true;

  // Page réaffichée par le serveur avec des erreurs : le focus va au
  // récapitulatif, une fois le défilement vers l'ancre #formulaire terminé
  // (le navigateur remettrait sinon le focus au début de la page).
  if (!recapitulatif.hidden) {
    const titre = recapitulatif.querySelector("h2");
    const focaliser = () => setTimeout(() => titre?.focus(), 0);
    if (document.readyState === "complete") focaliser();
    else window.addEventListener("load", focaliser, { once: true });
  }

  // Une fois signalée, une erreur est mise à jour pendant la correction.
  formulaire.addEventListener("input", (evenement) => {
    const champ = evenement.target;
    if (champ.getAttribute("aria-invalid") === "true" && champ.checkValidity()) afficherErreurChamp(champ, null);
  });

  formulaire.addEventListener("submit", (evenement) => {
    const champs = [...formulaire.elements].filter((el) => el.willValidate && el.id && el.type !== "hidden");
    const invalides = champs.filter((champ) => !champ.checkValidity());
    champs.forEach((champ) => afficherErreurChamp(champ, invalides.includes(champ) ? messageErreur(champ) : null));

    if (!invalides.length) {
      recapitulatif.hidden = true;
      return; // Envoi classique.
    }
    evenement.preventDefault();
    afficherRecapitulatif(recapitulatif, invalides.map((champ) => ({ id: champ.id, message: messageErreur(champ) })));
  });
}

function afficherRecapitulatif(recapitulatif, erreurs) {
  const titre = recapitulatif.querySelector("h2");
  const liste = recapitulatif.querySelector("ul");
  titre.textContent = erreurs.length > 1 ? `Le formulaire contient ${erreurs.length} erreurs` : "Le formulaire contient 1 erreur";
  liste.replaceChildren(
    ...erreurs.map(({ id, message }) => {
      const li = document.createElement("li");
      const lien = document.createElement("a");
      lien.href = `#${id}`;
      lien.textContent = message;
      lien.addEventListener("click", (evenement) => {
        evenement.preventDefault();
        document.getElementById(id)?.focus();
      });
      li.append(lien);
      return li;
    })
  );
  recapitulatif.hidden = false;
  titre.focus();
}
