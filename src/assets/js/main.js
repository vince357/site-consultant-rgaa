// Point d'entrée : chaque composant ne s'active que si son balisage est présent.
// Sans JavaScript, tout le contenu reste accessible (amélioration progressive).
import { initPreferences } from "./preferences.js";
import { initMenu } from "./menu.js";
import { initDialogues } from "./dialogue.js";
import { initOnglets } from "./onglets.js";
import { initAccordeons } from "./accordeon.js";
import { initFormulaireContact } from "./formulaire-contact.js";
import { initCourriels } from "./courriel.js";

initPreferences();
initMenu();
initDialogues();
initOnglets();
initAccordeons();
initFormulaireContact();
initCourriels();
