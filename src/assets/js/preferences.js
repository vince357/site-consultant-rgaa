// Préférences d'affichage : thème, taille et espacement du texte.
// - Motif APG « Switch » (role="switch" + aria-checked) pour le thème sombre ;
// - le thème suit prefers-color-scheme tant qu'aucun choix explicite n'est fait,
//   y compris si le réglage du système change pendant la visite ;
// - les réglages sont stockés dans localStorage et appliqués dans <head>
//   (voir base.njk) pour éviter un flash au chargement.

const CLE = "preferences-affichage";
const racine = document.documentElement;
const systemeSombre = window.matchMedia("(prefers-color-scheme: dark)");

function lire() {
  try {
    return JSON.parse(localStorage.getItem(CLE) || "{}");
  } catch {
    return {};
  }
}

function enregistrer(preferences) {
  try {
    localStorage.setItem(CLE, JSON.stringify(preferences));
  } catch {
    // Stockage indisponible (navigation privée stricte) : le réglage vaut pour la page.
  }
}

function themeEffectif(preferences) {
  if (preferences.theme === "clair" || preferences.theme === "sombre") return preferences.theme;
  return systemeSombre.matches ? "sombre" : "clair";
}

function appliquer(preferences) {
  for (const cle of ["theme", "taille", "espacement"]) {
    const valeur = preferences[cle];
    if (valeur && !(cle === "theme" && valeur === "systeme")) racine.dataset[cle] = valeur;
    else delete racine.dataset[cle];
  }
  synchroniser(preferences);
}

function synchroniser(preferences) {
  const sombre = themeEffectif(preferences) === "sombre";
  for (const bouton of document.querySelectorAll("[data-interrupteur-theme]")) {
    bouton.setAttribute("aria-checked", String(sombre));
  }
  const valeurs = { theme: preferences.theme || "systeme", taille: preferences.taille || "", espacement: preferences.espacement || "" };
  for (const radio of document.querySelectorAll("[data-formulaire-parametres] input[type='radio']")) {
    radio.checked = radio.value === valeurs[radio.name];
  }
}

export function initPreferences() {
  for (const bouton of document.querySelectorAll("[data-interrupteur-theme]")) {
    bouton.hidden = false;
    bouton.addEventListener("click", () => {
      const preferences = lire();
      preferences.theme = themeEffectif(preferences) === "sombre" ? "clair" : "sombre";
      enregistrer(preferences);
      appliquer(preferences);
    });
  }

  const formulaire = document.querySelector("[data-formulaire-parametres]");
  formulaire?.addEventListener("change", (evenement) => {
    const { name, value } = evenement.target;
    const preferences = lire();
    if (value && value !== "systeme") preferences[name] = value;
    else delete preferences[name];
    enregistrer(preferences);
    appliquer(preferences);
  });

  systemeSombre.addEventListener("change", () => synchroniser(lire()));
  synchroniser(lire());
}
