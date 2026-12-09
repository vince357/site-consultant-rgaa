// Formulaire de contact : validation accessible et envoi sans rechargement.
// - Sans JavaScript : validation native du navigateur puis envoi classique à
//   contact.php, qui redirige vers une page de confirmation ou d'erreur.
// - Avec JavaScript : validation au moment de l'envoi, messages d'erreur liés à
//   chaque champ (aria-describedby + aria-invalid), récapitulatif des erreurs
//   avec liens vers les champs et focus sur ce récapitulatif ; puis envoi en
//   fetch et message de confirmation qui reçoit le focus.

const MESSAGES = {
  valueMissing: (libelle) => `Renseignez le champ « ${libelle} ».`,
  typeMismatch: () => "Saisissez une adresse électronique valide, par exemple nom@domaine.fr.",
};

function libelleDe(champ) {
  const label = champ.labels?.[0];
  return (label?.dataset.libelle || label?.textContent || champ.name).replace("*", "").trim();
}

function messageErreur(champ) {
  if (champ.validity.valueMissing) return MESSAGES.valueMissing(libelleDe(champ));
  if (champ.validity.typeMismatch) return MESSAGES.typeMismatch();
  return champ.validationMessage;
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
  const statut = document.querySelector("[data-statut-envoi]");
  formulaire.noValidate = true;

  const horodatage = formulaire.elements.horodatage;
  if (horodatage) horodatage.value = String(Date.now());

  // Une fois signalée, une erreur est mise à jour pendant la correction.
  formulaire.addEventListener("input", (evenement) => {
    const champ = evenement.target;
    if (champ.getAttribute("aria-invalid") === "true" && champ.checkValidity()) afficherErreurChamp(champ, null);
  });

  formulaire.addEventListener("submit", async (evenement) => {
    evenement.preventDefault();
    const champs = [...formulaire.elements].filter((el) => el.willValidate && el.id);
    const invalides = champs.filter((champ) => !champ.checkValidity());
    champs.forEach((champ) => afficherErreurChamp(champ, invalides.includes(champ) ? messageErreur(champ) : null));

    if (invalides.length) {
      afficherRecapitulatif(recapitulatif, invalides.map((champ) => ({ id: champ.id, message: messageErreur(champ) })));
      return;
    }
    recapitulatif.hidden = true;

    const bouton = formulaire.querySelector("[type='submit']");
    bouton.disabled = true;
    statut.textContent = "Envoi en cours…";
    try {
      const reponse = await fetch(formulaire.action, {
        method: "POST",
        body: new FormData(formulaire),
        headers: { Accept: "application/json" },
      });
      const donnees = await reponse.json().catch(() => ({}));
      if (reponse.ok && donnees.ok) {
        afficherSucces(formulaire);
        return;
      }
      if (donnees.erreurs) {
        const erreurs = Object.entries(donnees.erreurs).map(([id, message]) => {
          afficherErreurChamp(document.getElementById(id), message);
          return { id, message };
        });
        afficherRecapitulatif(recapitulatif, erreurs);
        statut.textContent = "";
      } else {
        statut.textContent = donnees.message || "Le message n'a pas pu être envoyé. Réessayez plus tard ou écrivez directement par courriel.";
      }
    } catch {
      statut.textContent = "Le message n'a pas pu être envoyé (problème de connexion). Réessayez plus tard ou écrivez directement par courriel.";
    } finally {
      bouton.disabled = false;
    }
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

function afficherSucces(formulaire) {
  const succes = document.createElement("div");
  succes.className = "message-succes";
  succes.innerHTML =
    '<h2 tabindex="-1">Message envoyé</h2><p>Merci, votre message a bien été transmis. Je vous réponds dans les meilleurs délais.</p>';
  formulaire.replaceWith(succes);
  document.querySelector("[data-statut-envoi]").textContent = "";
  succes.querySelector("h2").focus();
}
