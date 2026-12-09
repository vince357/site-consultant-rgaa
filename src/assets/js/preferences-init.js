// Chargé de façon bloquante dans <head> : applique les préférences d'affichage
// enregistrées avant le premier rendu, pour éviter un flash du mauvais thème.
(function () {
  var racine = document.documentElement;
  racine.classList.add("js");
  try {
    var p = JSON.parse(localStorage.getItem("preferences-affichage") || "{}");
    if (p.theme === "clair" || p.theme === "sombre") racine.dataset.theme = p.theme;
    if (p.taille) racine.dataset.taille = p.taille;
    if (p.espacement) racine.dataset.espacement = p.espacement;
  } catch (e) {}
})();
