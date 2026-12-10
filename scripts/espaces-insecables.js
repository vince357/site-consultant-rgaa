// Typographie française : remplace l'espace ordinaire par une espace insécable
// avant « : » (U+00A0), avant « ; ! ? » et à l'intérieur des guillemets « »
// (espace fine insécable U+202F), pour éviter les retours à la ligne importuns.
// Seul le texte est modifié : balises, attributs, scripts, styles, code et
// champs de saisie restent intacts.

const IGNORES = new Set(["script", "style", "pre", "code", "textarea"]);
const NBSP = " ";
const FINE = " ";

function corriger(texte) {
  return texte
    .replace(/[  ](:)/g, `${NBSP}$1`)
    .replace(/[  ]([;!?»])/g, `${FINE}$1`)
    .replace(/(«)[  ]/g, `$1${FINE}`);
}

export function espacesInsecables(html) {
  const morceaux = html.split(/(<[^>]*>)/);
  let ignore = null;
  return morceaux
    .map((morceau) => {
      if (morceau.startsWith("<")) {
        const balise = /^<\/?([a-z0-9-]+)/i.exec(morceau)?.[1]?.toLowerCase();
        if (!ignore && IGNORES.has(balise) && !morceau.startsWith("</") && !morceau.endsWith("/>")) ignore = balise;
        else if (ignore && morceau.startsWith(`</${ignore}`)) ignore = null;
        return morceau;
      }
      return ignore ? morceau : corriger(morceau);
    })
    .join("");
}

// Tableaux de données : sur petit écran, un tableau peut être plus large que
// la page (cas particulier admis par le critère RGAA 10.11). Chaque tableau est
// placé dans une zone défilante (role="group"), atteignable au clavier (tabindex="0") et
// nommée d'après la légende du tableau ou, à défaut, le titre qui le précède.
export function tableauxDefilants(html) {
  let dernierTitre = "Tableau";
  return html.replace(/<h[2-4][^>]*>([\s\S]*?)<\/h[2-4]>|<table[\s\S]*?<\/table>/g, (bloc, titre) => {
    if (titre !== undefined) {
      dernierTitre = titre.replace(/<[^>]+>/g, "").trim();
      return bloc;
    }
    const legende = /<caption[^>]*>([\s\S]*?)<\/caption>/.exec(bloc)?.[1].replace(/<[^>]+>/g, "").trim();
    const nom = (legende || dernierTitre).replace(/"/g, "&quot;");
    return `<div class="tableau-defilant" role="group" tabindex="0" aria-label="${nom} (tableau)">${bloc}</div>`;
  });
}

// Critères RGAA : toute mention « critère 1.1 » (ou « critères 3.2 et 3.3 »)
// devient un lien vers la fiche officielle du critère, sauf dans les liens,
// boutons, titres et zones techniques (où un lien serait mal placé).
const URL_CRITERES = "https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/";
const SANS_LIEN = new Set(["a", "button", "h1", "h2", "h3", "h4", "h5", "h6", "title", "script", "style", "pre", "code", "textarea", "option", "label", "summary"]);
const NUMERO = String.raw`(?:1[0-3]|[1-9])\.\d{1,2}(?![.,]?\d)`;
const MENTION = new RegExp(String.raw`(crit[èe]res?)((?:\s|&nbsp;)+(?:RGAA(?:\s|&nbsp;)+)?)(${NUMERO}(?:(?:,(?:\s|&nbsp;)*|(?:\s|&nbsp;)+(?:et|ou|à)(?:\s|&nbsp;)+)${NUMERO})*)`, "gi");

function lier(numero, texte = numero) {
  return `<a href="${URL_CRITERES}#${numero}">${texte}</a>`;
}

export function liensCriteres(html) {
  const morceaux = html.split(/(<[^>]*>)/);
  const pile = [];
  return morceaux
    .map((morceau) => {
      if (morceau.startsWith("<")) {
        const balise = /^<\/?([a-z0-9-]+)/i.exec(morceau)?.[1]?.toLowerCase();
        if (SANS_LIEN.has(balise)) {
          if (morceau.startsWith("</")) pile.pop();
          else if (!morceau.endsWith("/>")) pile.push(balise);
        }
        return morceau;
      }
      if (pile.length) return morceau;
      return morceau.replace(MENTION, (_, mot, espace, liste) => {
        let premier = true;
        return liste.replace(new RegExp(NUMERO, "g"), (numero) => {
          if (!premier) return lier(numero);
          premier = false;
          return lier(numero, `${mot}${espace}${numero}`);
        });
      });
    })
    .join("");
}
