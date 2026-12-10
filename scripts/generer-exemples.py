"""Génère les exemples de livrables pour la société fictive ACME.

Produit :
- src/_data/acme.json : données de la grille, utilisées par les pages HTML ;
- src/exemples/fichiers/grille-audit-acme.xlsx : grille d'audit complète
  (échantillon, critères, résultats, synthèse, une feuille par page), chaque
  critère étant un lien vers sa fiche officielle ;
- src/_includes/rapport-audit-acme.md et declaration-accessibilite-acme.md,
  inclus dans les pages HTML ;
- src/exemples/fichiers/*.docx et *.odt : rapport d'audit, déclaration
  d'accessibilité et schéma pluriannuel (src/_includes/schema-pluriannuel-acme.md).

Usage : python3 scripts/generer-exemples.py
(nécessite openpyxl, pandoc et LibreOffice pour calculer les formules du tableur)
Le résultat est versionné : il n'est à relancer qu'après modification.
"""

import json
import shutil
import subprocess
import tempfile
from pathlib import Path

from openpyxl import Workbook
from openpyxl.formatting.rule import CellIsRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation

RACINE = Path(__file__).resolve().parent.parent
URL_CRITERES = "https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/"
CRITERES = json.loads((RACINE / "scripts/donnees/criteres-rgaa-4.1.2.json").read_text(encoding="utf-8"))

ECHANTILLON = [
    ("P01", "Accueil", "https://acme.example/"),
    ("P02", "Recherche (résultats)", "https://acme.example/recherche?q=agrafeuse"),
    ("P03", "Liste de produits", "https://acme.example/fournitures/"),
    ("P04", "Fiche produit", "https://acme.example/produit/agrafeuse-pro-24"),
    ("P05", "Panier", "https://acme.example/panier"),
    ("P06", "Création de compte", "https://acme.example/compte/creation"),
    ("P07", "Contact", "https://acme.example/contact"),
    ("P08", "Mentions légales", "https://acme.example/mentions-legales"),
    ("P09", "Accessibilité", "https://acme.example/accessibilite"),
    ("P10", "Plan du site", "https://acme.example/plan-du-site"),
]

# Non-conformités relevées (critère : pages concernées, constat, recommandation, priorité).
NON_CONFORMES = {
    "1.1": ("P01, P04, P05", "Les boutons-icônes « Rechercher » et « Panier » (images SVG) n'ont pas d'alternative textuelle.",
            "Ajouter un intitulé à chaque bouton-icône, par exemple avec aria-label=\"Rechercher\", ou un texte masqué visuellement.", "Haute"),
    "1.2": ("P01", "Les illustrations décoratives du bandeau d'accueil ont une alternative non vide (alt=\"bandeau\").",
            "Utiliser alt=\"\" pour les images de décoration.", "Basse"),
    "1.3": ("Toutes", "Le logo a pour alternative « logo » au lieu du nom de la société.",
            "Remplacer par une alternative pertinente : « ACME – Accueil ».", "Moyenne"),
    "3.2": ("P03, P04, P05", "Les prix barrés et les mentions de livraison sont en gris #999999 sur blanc (contraste 2,8:1).",
            "Utiliser une couleur offrant un contraste d'au moins 4,5:1, par exemple #595959.", "Haute"),
    "3.3": ("P02, P06, P07", "Les bordures des champs de formulaire (#CCCCCC sur blanc, 1,6:1) sont peu visibles.",
            "Utiliser une bordure offrant un contraste d'au moins 3:1 avec le fond.", "Moyenne"),
    "6.1": ("P01, P03", "Plusieurs liens « En savoir plus » mènent à des destinations différentes, sans contexte.",
            "Rendre chaque intitulé explicite, par exemple « En savoir plus sur la livraison gratuite ».", "Moyenne"),
    "7.1": ("Toutes", "Le bouton du menu « Catégories » n'indique pas s'il est ouvert ou fermé.",
            "Appliquer le motif « disclosure » : élément button avec aria-expanded et aria-controls.", "Haute"),
    "7.3": ("P01", "Les flèches du carrousel de promotions ne sont pas atteignables au clavier (éléments div cliquables).",
            "Utiliser des éléments button natifs, focalisables et activables au clavier.", "Haute"),
    "7.5": ("P04", "Le message « Produit ajouté au panier » n'est pas restitué par les lecteurs d'écran.",
            "Placer le message dans une zone role=\"status\" présente dès le chargement de la page.", "Haute"),
    "8.2": ("P03, P04", "Le code contient des attributs id en double et des listes mal imbriquées.",
            "Corriger les erreurs de validation signalées par le validateur du W3C.", "Basse"),
    "8.6": ("P04", "Toutes les fiches produits ont le même titre de page : « ACME – Produit ».",
            "Inclure le nom du produit dans le titre : « Agrafeuse Pro 24 – ACME ».", "Moyenne"),
    "9.1": ("P04, P05", "La page Panier n'a pas de titre de niveau 1 ; la fiche produit passe du niveau 1 au niveau 4.",
            "Ajouter un titre h1 sur chaque page et respecter la hiérarchie des niveaux.", "Moyenne"),
    "10.7": ("Toutes", "La feuille de styles supprime l'indication de focus (outline: none) sur les liens et boutons.",
             "Rétablir un indicateur de focus visible et suffisamment contrasté.", "Haute"),
    "10.11": ("P05", "À 320 px de large, le tableau du panier impose un défilement horizontal.",
              "Réorganiser le panier en liste sur petit écran, sans perte d'information.", "Moyenne"),
    "10.12": ("P01, P04", "Avec un espacement du texte augmenté, les libellés des boutons sont tronqués (hauteur fixe).",
              "Supprimer les hauteurs fixes et utiliser des unités relatives.", "Basse"),
    "11.1": ("Toutes", "Le champ de recherche n'a pas d'étiquette : seul un texte indicatif (placeholder) est présent.",
             "Associer une étiquette au champ (label visible ou, à défaut, aria-label).", "Haute"),
    "11.10": ("P06, P07", "Les champs obligatoires ne sont signalés que par un astérisque rouge, non expliqué.",
              "Indiquer en début de formulaire la signification de l'astérisque, et ajouter l'attribut required.", "Moyenne"),
    "11.11": ("P06", "Les messages d'erreur ne précisent pas le format attendu (date de naissance, téléphone).",
              "Donner un exemple de format attendu dans le message d'erreur.", "Moyenne"),
    "11.13": ("P06", "Les champs d'identité et d'adresse n'ont pas d'attribut autocomplete.",
              "Ajouter les valeurs autocomplete appropriées (given-name, family-name, email, street-address…).", "Basse"),
    "12.7": ("Toutes", "Aucun lien d'évitement ne permet d'accéder directement au contenu principal.",
             "Ajouter un lien « Aller au contenu » en début de page, visible au moins à la prise de focus.", "Moyenne"),
    "13.8": ("P01", "Le carrousel défile automatiquement sans possibilité de le mettre en pause.",
             "Ajouter un bouton « Pause » ou arrêter le défilement automatique.", "Haute"),
}

# Personnes impactées par chaque non-conformité relevée.
IMPACTS = {
    "1.1": "Personnes aveugles (lecteur d'écran), utilisateurs de commande vocale",
    "1.2": "Personnes aveugles (lecteur d'écran)",
    "1.3": "Personnes aveugles (lecteur d'écran)",
    "3.2": "Personnes malvoyantes, daltoniennes, âgées ; tous en plein soleil sur téléphone",
    "3.3": "Personnes malvoyantes, daltoniennes, âgées",
    "6.1": "Personnes aveugles (liste des liens), personnes avec troubles cognitifs",
    "7.1": "Personnes aveugles (lecteur d'écran)",
    "7.3": "Personnes naviguant au clavier (handicap moteur, aveugles), utilisateurs de commande vocale",
    "7.5": "Personnes aveugles (lecteur d'écran)",
    "8.2": "Personnes utilisant une technologie d'assistance",
    "8.6": "Personnes aveugles, personnes avec troubles cognitifs ou de l'attention",
    "9.1": "Personnes aveugles (navigation par titres), personnes avec troubles cognitifs",
    "10.7": "Personnes naviguant au clavier (handicap moteur), personnes malvoyantes",
    "10.11": "Personnes malvoyantes utilisant le zoom, utilisateurs de téléphone",
    "10.12": "Personnes dyslexiques, malvoyantes",
    "11.1": "Personnes aveugles, utilisateurs de commande vocale, personnes avec troubles cognitifs",
    "11.10": "Personnes aveugles, daltoniennes, personnes avec troubles cognitifs",
    "11.11": "Personnes avec troubles cognitifs, personnes aveugles, tous les utilisateurs",
    "11.13": "Personnes avec handicap moteur ou troubles cognitifs (saisie facilitée)",
    "12.7": "Personnes naviguant au clavier (handicap moteur, aveugles)",
    "13.8": "Personnes avec troubles de l'attention, aveugles (lecteur d'écran perturbé), malvoyantes (zoom)",
}

# Profils principalement concernés par chaque thématique (feuille Critères).
PROFILS_THEMATIQUE = {
    "Images": "Personnes aveugles et malvoyantes",
    "Cadres": "Personnes aveugles",
    "Couleurs": "Personnes malvoyantes et daltoniennes",
    "Multimédia": "Personnes sourdes et malentendantes, aveugles, avec troubles cognitifs",
    "Tableaux": "Personnes aveugles",
    "Liens": "Personnes aveugles, avec troubles cognitifs",
    "Scripts": "Personnes aveugles, naviguant au clavier (handicap moteur)",
    "Éléments obligatoires": "Personnes aveugles, utilisant une technologie d'assistance",
    "Structuration de l’information": "Personnes aveugles, avec troubles cognitifs",
    "Présentation de l’information": "Personnes malvoyantes, dyslexiques, naviguant au clavier",
    "Formulaires": "Personnes aveugles, avec troubles cognitifs ou handicap moteur",
    "Navigation": "Personnes aveugles, naviguant au clavier, avec troubles cognitifs",
    "Consultation": "Personnes avec troubles cognitifs ou épilepsie, handicap moteur, malvoyantes",
}

NON_APPLICABLES = {
    "1.4", "1.5", "1.6", "1.7", "1.9", "2.1", "2.2",
    "4.1", "4.2", "4.3", "4.4", "4.5", "4.6", "4.7", "4.8", "4.9", "4.10", "4.11", "4.12", "4.13",
    "5.1", "5.2", "5.3", "5.8", "8.7", "8.8", "8.10", "9.4", "10.13", "10.14",
    "12.10", "13.1", "13.3", "13.4", "13.5", "13.6", "13.7", "13.10", "13.12",
}

LIBELLES = {"C": "Conforme", "NC": "Non conforme", "NA": "Non applicable"}
IDS_PAGES = [i for i, _, _ in ECHANTILLON]


def pages_non_conformes(num):
    pages = NON_CONFORMES[num][0]
    return IDS_PAGES if pages == "Toutes" else [p.strip() for p in pages.split(",")]


def statut_page(num, page):
    """Statut d'un critère sur une page de l'échantillon (données d'exemple)."""
    if num in NON_APPLICABLES:
        return "NA"
    if num in NON_CONFORMES:
        return "NC" if page in pages_non_conformes(num) else "C"
    return "C"


# Résultats par page : nombre de critères C / NC / NA et taux.
PAGES_NC = []
for _id, _nom, _url in ECHANTILLON:
    _s = [statut_page(c["numero"], _id) for c in CRITERES["criteres"]]
    _c, _nc = _s.count("C"), _s.count("NC")
    PAGES_NC.append({"id": _id, "nom": _nom, "C": _c, "NC": _nc, "NA": _s.count("NA"),
                     "taux": str(round(100 * _c / (_c + _nc), 1)).replace(".", ",")})
_moyen = sum(float(p["taux"].replace(",", ".")) for p in PAGES_NC) / len(PAGES_NC)
TAUX_MOYEN = str(round(_moyen, 1)).replace(".", ",")


def construire_donnees():
    criteres = []
    for c in CRITERES["criteres"]:
        num = c["numero"]
        statut = "NC" if num in NON_CONFORMES else "NA" if num in NON_APPLICABLES else "C"
        entree = {**c, "profils": PROFILS_THEMATIQUE[c["thematique"]], "statut": statut, "libelleStatut": LIBELLES[statut], "url": URL_CRITERES + "#" + num}
        if statut == "NC":
            pages, constat, reco, priorite = NON_CONFORMES[num]
            entree.update(pages=pages, constat=constat, recommandation=reco, priorite=priorite, impacts=IMPACTS[num])
        criteres.append(entree)

    comptes = {s: sum(1 for c in criteres if c["statut"] == s) for s in LIBELLES}
    taux = round(100 * comptes["C"] / (comptes["C"] + comptes["NC"]), 1)
    thematiques = []
    for c in criteres:
        if not thematiques or thematiques[-1]["nom"] != c["thematique"]:
            thematiques.append({"nom": c["thematique"], "numero": c["numero"].split(".")[0], "criteres": []})
        thematiques[-1]["criteres"].append(c)
    for t in thematiques:
        t["nonConformes"] = sum(1 for c in t["criteres"] if c["statut"] == "NC")

    return {
        "societe": "ACME (société fictive)",
        "site": "Boutique en ligne ACME – https://acme.example/",
        "referentiel": "RGAA 4.1.2",
        "dateAudit": "Novembre 2026 (exemple)",
        "environnement": "NVDA 2026.3 et Firefox ; JAWS 2026 et Chrome ; VoiceOver et Safari (macOS et iOS) ; TalkBack et Chrome (Android)",
        "auditeur": "Vincent de La Fonchais",
        "pagesNC": PAGES_NC,
        "source": CRITERES["source"],
        "echantillon": [{"id": i, "nom": n, "url": u} for i, n, u in ECHANTILLON],
        "comptes": comptes,
        "taux": str(taux).replace(".", ","),
        "tauxMoyen": TAUX_MOYEN,
        "thematiques": thematiques,
        "nonConformes": [c for c in criteres if c["statut"] == "NC"],
    }



# --- Tableur -----------------------------------------------------------------
# Mise en forme inspirée des grilles d'audit usuelles : feuille Échantillon,
# référentiel des critères, tableau de bord des résultats, synthèse par page,
# puis une feuille par page (P01, P02…). Les statuts des feuilles de page sont
# saisis ; tout le reste est calculé par des formules.

VERT = "1D5C3A"
POLICE = "Calibri"
ENTETE = PatternFill("solid", fgColor=VERT)
CLAIR = PatternFill("solid", fgColor="E6F1E9")
TRAIT = Side(style="hair", color="7F8C84")
BORDURE = Border(left=TRAIT, right=TRAIT, top=TRAIT, bottom=TRAIT)
HAUT = Alignment(wrap_text=True, vertical="top")
CENTRE = Alignment(horizontal="center", vertical="top", wrap_text=True)
COULEURS_STATUT = {"C": ("CDEBD6", "0F3F26"), "NC": ("F6D3D0", "8A1C14"), "NA": ("E4E4E4", "333333"), "NT": ("FFF2CC", "5C4400")}


def police(taille=11, couleur="1A211C", lien=False):
    return Font(name=POLICE, size=taille, color="0B57D0" if lien else couleur, underline="single" if lien else None)


def entetes(feuille, ligne, libelles):
    for col, libelle in enumerate(libelles, start=1):
        cellule = feuille.cell(row=ligne, column=col, value=libelle)
        cellule.font = police(12, "FFFFFF")
        cellule.fill = ENTETE
        cellule.alignment = Alignment(wrap_text=True, vertical="center")
        cellule.border = BORDURE


def cellule(feuille, ligne, col, valeur, alignement=HAUT, lien=None, taille=11):
    c = feuille.cell(row=ligne, column=col, value=valeur)
    c.font = police(taille, lien=bool(lien))
    c.alignment = alignement
    c.border = BORDURE
    if lien:
        c.hyperlink = lien
    return c


def couleurs_statuts(feuille, plage):
    for statut, (fond, texte) in COULEURS_STATUT.items():
        feuille.conditional_formatting.add(plage, CellIsRule(
            operator="equal", formula=[f'"{statut}"'],
            fill=PatternFill("solid", fgColor=fond, bgColor=fond), font=Font(name=POLICE, color=texte)))


def largeurs(feuille, valeurs):
    for i, largeur in enumerate(valeurs, start=1):
        feuille.column_dimensions[get_column_letter(i)].width = largeur


def ecrire_xlsx(donnees, chemin):
    classeur = Workbook()
    criteres = [c for t in donnees["thematiques"] for c in t["criteres"]]
    n = len(criteres)
    pages = donnees["echantillon"]
    premiere = 4  # première ligne de critère dans les feuilles Critères, Synthèse et Pxx
    derniere = premiere + n - 1

    # Échantillon -------------------------------------------------------------
    ech = classeur.active
    ech.title = "Echantillon"
    ech["A1"] = "RGAA 4.1.2 – GRILLE D'ÉVALUATION (exemple fictif)"
    ech["A1"].font = police(16, VERT)
    ech["A2"] = "Échantillon évalué"
    ech["A2"].font = police(13, VERT)
    meta = [("Type d'audit", "Audit de conformité RGAA 4.1.2"), ("Date", donnees["dateAudit"]),
            ("Auditeur", donnees["auditeur"]), ("Site", donnees["site"]),
            ("Environnement de test", donnees["environnement"])]
    for i, (cle, valeur) in enumerate(meta, start=3):
        ech.cell(row=i, column=1, value=f"{cle} :").font = police(11, VERT)
        ech.cell(row=i, column=2, value=valeur).font = police()
    ligne_ech = 10
    entetes(ech, ligne_ech, ["N° page", "Titre de la page", "URL", "Commentaire"])
    commentaires = {"P01": "Page obligatoire", "P07": "Page obligatoire", "P08": "Page obligatoire",
                    "P09": "Page obligatoire", "P10": "Page obligatoire"}
    for i, p in enumerate(pages, start=ligne_ech + 1):
        cellule(ech, i, 1, p["id"])
        cellule(ech, i, 2, p["nom"])
        cellule(ech, i, 3, p["url"])
        cellule(ech, i, 4, commentaires.get(p["id"], "Gabarit représentatif"))
    fin = ligne_ech + len(pages) + 2
    ech.cell(row=fin, column=1, value="Document d'exemple : la société ACME, son site et les résultats sont fictifs.").font = police(10)
    ech.cell(row=fin + 1, column=1, value="Intitulés des critères : " + donnees["source"]).font = police(10)
    largeurs(ech, (24, 34, 52, 26))
    ech.freeze_panes = f"A{ligne_ech + 1}"

    # Critères ------------------------------------------------------------------
    crit = classeur.create_sheet("Criteres")
    crit["A1"] = "Critères du RGAA 4.1.2 – chaque numéro renvoie à la fiche officielle du critère"
    crit["A1"].font = police(13, VERT)
    entetes(crit, 3, ["Thématique", "Critère", "Niveau WCAG", "Intitulé du critère", "Personnes principalement concernées"])
    for i, c in enumerate(criteres, start=premiere):
        cellule(crit, i, 1, c["thematique"])
        cellule(crit, i, 2, c["numero"], CENTRE, lien=c["url"])
        cellule(crit, i, 3, c["niveau"], CENTRE)
        cellule(crit, i, 4, c["critere"])
        cellule(crit, i, 5, c["profils"])
    largeurs(crit, (22, 9, 9, 80, 40))
    crit.freeze_panes = "A4"
    crit.auto_filter.ref = f"A3:E{derniere}"

    # Feuilles de page --------------------------------------------------------
    validation_statut = 'Statuts : C (conforme), NC (non conforme), NA (non applicable), NT (non testé)'
    for p in pages:
        f = classeur.create_sheet(p["id"])
        f["A1"], f["B1"] = "Page", p["nom"]
        f["A2"], f["B2"] = "URL", p["url"]
        for ref in ("A1", "A2"):
            f[ref].font = police(12, "FFFFFF")
            f[ref].fill = ENTETE
        f["B1"].font = police(12)
        f["B2"].font = police(11)
        f.merge_cells("B1:I1")
        f.merge_cells("B2:I2")
        entetes(f, 3, ["Thématique", "Critère", "Niveau WCAG", "Intitulé du critère", "Statut",
                       "Dérogation", "Personnes impactées", "Modifications à apporter", "Commentaire"])
        for i, c in enumerate(criteres, start=premiere):
            statut = statut_page(c["numero"], p["id"])
            modif = c.get("recommandation", "") if statut == "NC" else ""
            commentaire = c.get("constat", "") if statut == "NC" else ""
            cellule(f, i, 1, c["thematique"])
            cellule(f, i, 2, c["numero"], CENTRE, lien=c["url"])
            cellule(f, i, 3, c["niveau"], CENTRE)
            cellule(f, i, 4, c["critere"])
            cellule(f, i, 5, statut, CENTRE)
            cellule(f, i, 6, "", CENTRE)
            cellule(f, i, 7, c.get("impacts", "") if statut == "NC" else "")
            cellule(f, i, 8, modif)
            cellule(f, i, 9, commentaire)
        dv = DataValidation(type="list", formula1='"C,NC,NA,NT"', allow_blank=True,
                            promptTitle="Statut", prompt=validation_statut, showInputMessage=True)
        dv.add(f"E{premiere}:E{derniere}")
        f.add_data_validation(dv)
        couleurs_statuts(f, f"E{premiere}:E{derniere}")
        largeurs(f, (20, 9, 9, 60, 9, 11, 34, 50, 50))
        f.freeze_panes = "E4"
        f.auto_filter.ref = f"A3:I{derniere}"

    # Synthèse ------------------------------------------------------------------
    syn = classeur.create_sheet("Synthese", 2)
    syn["A1"] = "Synthèse : statut de chaque critère sur chaque page"
    syn["A1"].font = police(13, VERT)
    syn["A2"] = "Un critère est non conforme (NC) s'il l'est sur au moins une page, conforme (C) s'il est conforme sur au moins une page et non conforme sur aucune, non applicable (NA) sinon."
    syn["A2"].font = police(10)
    col_pages = 5
    col_global = col_pages + len(pages)
    entetes(syn, 3, ["Thématique", "Critère", "Intitulé du critère", "Niveau WCAG"] + [p["id"] for p in pages] + ["Résultat"])
    for i, c in enumerate(criteres, start=premiere):
        cellule(syn, i, 1, c["thematique"])
        cellule(syn, i, 2, c["numero"], CENTRE, lien=c["url"])
        cellule(syn, i, 3, c["critere"])
        cellule(syn, i, 4, c["niveau"], CENTRE)
        for j, p in enumerate(pages):
            cellule(syn, i, col_pages + j, f"='{p['id']}'!E{i}", CENTRE)
        plage = f"{get_column_letter(col_pages)}{i}:{get_column_letter(col_global - 1)}{i}"
        cellule(syn, i, col_global,
                f'=IF(COUNTIF({plage},"NC")>0,"NC",IF(COUNTIF({plage},"C")>0,"C",IF(COUNTIF({plage},"NT")>0,"NT","NA")))',
                CENTRE)
    couleurs_statuts(syn, f"{get_column_letter(col_pages)}{premiere}:{get_column_letter(col_global)}{derniere}")
    largeurs(syn, (20, 9, 60, 9) + (6,) * len(pages) + (11,))
    syn.freeze_panes = "E4"
    syn.auto_filter.ref = f"A3:{get_column_letter(col_global)}{derniere}"
    globale = f"Synthese!${get_column_letter(col_global)}${premiere}:${get_column_letter(col_global)}${derniere}"

    # Résultats (tableau de bord) -------------------------------------------
    res = classeur.create_sheet("Resultats", 1)
    res["A1"] = "Tableau de bord – audit RGAA 4.1.2 de la boutique ACME (exemple fictif)"
    res["A1"].font = police(16, VERT)
    entetes(res, 3, ["Indicateur", "Valeur"])
    indicateurs = [
        ("Critères conformes", f'=COUNTIF({globale},"C")', "0"),
        ("Critères non conformes", f'=COUNTIF({globale},"NC")', "0"),
        ("Critères non applicables", f'=COUNTIF({globale},"NA")', "0"),
        ("Taux de conformité global", "=B4/(B4+B5)", "0.0%"),
        ("Taux de conformité moyen (moyenne des pages)", f"=AVERAGE(F11:F{10 + len(pages)})", "0.0%"),
    ]
    for i, (libelle, formule, format_) in enumerate(indicateurs, start=4):
        cellule(res, i, 1, libelle)
        v = cellule(res, i, 2, formule, Alignment(horizontal="right", vertical="top"), taille=13)
        v.number_format = format_
    entetes(res, 10, ["N° page", "Titre de la page", "C", "NC", "NA", "Taux"])
    for i, p in enumerate(pages, start=11):
        cellule(res, i, 1, p["id"])
        cellule(res, i, 2, p["nom"])
        cellule(res, i, 3, f"=COUNTIF('{p['id']}'!$E${premiere}:$E${derniere},\"C\")", CENTRE)
        cellule(res, i, 4, f"=COUNTIF('{p['id']}'!$E${premiere}:$E${derniere},\"NC\")", CENTRE)
        cellule(res, i, 5, f"=COUNTIF('{p['id']}'!$E${premiere}:$E${derniere},\"NA\")", CENTRE)
        t = cellule(res, i, 6, f"=IF(C{i}+D{i}=0,\"\",C{i}/(C{i}+D{i}))", CENTRE)
        t.number_format = "0.0%"
    note = 12 + len(pages)
    res.cell(row=note, column=1, value="Taux global : critères conformes / (critères conformes + critères non conformes), "
             "un critère étant non conforme dès qu'il l'est sur une page. Méthode de calcul : "
             "https://accessibilite.numerique.gouv.fr/methode/").font = police(10)
    res.cell(row=note, column=1).hyperlink = "https://accessibilite.numerique.gouv.fr/methode/"
    largeurs(res, (44, 30, 8, 8, 8, 10))

    # Non-conformités détaillées ------------------------------------------------
    ncf = classeur.create_sheet("NonConformites", 3)
    ncf["A1"] = "Non-conformités : constats et recommandations"
    ncf["A1"].font = police(13, VERT)
    entetes(ncf, 3, ["Critère", "Intitulé du critère", "Pages", "Personnes impactées", "Constat", "Recommandation", "Priorité"])
    for i, c in enumerate(donnees["nonConformes"], start=4):
        cellule(ncf, i, 1, c["numero"], CENTRE, lien=c["url"])
        cellule(ncf, i, 2, c["critere"])
        cellule(ncf, i, 3, c["pages"])
        cellule(ncf, i, 4, c["impacts"])
        cellule(ncf, i, 5, c["constat"])
        cellule(ncf, i, 6, c["recommandation"])
        cellule(ncf, i, 7, c["priorite"], CENTRE)
    largeurs(ncf, (9, 40, 14, 32, 48, 48, 10))
    ncf.freeze_panes = "B4"

    for f in classeur.worksheets:
        f.sheet_view.zoomScale = 110
    classeur.properties.title = "Grille d'audit RGAA – ACME (exemple fictif)"
    classeur.properties.creator = donnees["auditeur"]
    classeur.properties.language = "fr-FR"

    # Enregistrement puis passage par LibreOffice pour calculer et mémoriser les
    # résultats des formules (affichés même par les visionneuses sans calcul).
    with tempfile.TemporaryDirectory() as tmp:
        brut = Path(tmp) / "brut" / chemin.name
        brut.parent.mkdir()
        classeur.save(brut)
        if shutil.which("soffice"):
            subprocess.run(["soffice", "--headless", "--calc", "--convert-to", "xlsx:Calc MS Excel 2007 XML",
                            "--outdir", tmp, str(brut)], check=True, capture_output=True)
            shutil.copy(Path(tmp) / chemin.name, chemin)
        else:
            print("LibreOffice absent : formules non précalculées.")
            shutil.copy(brut, chemin)


# --- Rapport d'audit et déclaration d'accessibilité ------------------------------

def lien_critere(c, avec_mot=True):
    texte = f"critère {c['numero']}" if avec_mot else c["numero"]
    return f"[{texte}]({c['url']})"


def rapport_md(d):
    nc = d["nonConformes"]
    par_priorite = {p: [c for c in nc if c["priorite"] == p] for p in ("Haute", "Moyenne", "Basse")}
    l = []
    l += ["## Synthèse", "",
          f"La boutique en ligne d'ACME a été auditée en {d['dateAudit'].split(' (')[0].lower()} selon le "
          f"[{d['referentiel']}](https://accessibilite.numerique.gouv.fr/), sur un échantillon de {len(d['echantillon'])} pages, "
          "consultées sur ordinateur et sur téléphone.", "",
          f"- Taux de conformité global : {d['taux']} %",
          f"- Taux de conformité moyen (moyenne des pages) : {d['tauxMoyen']} %",
          f"- Critères conformes : {d['comptes']['C']}",
          f"- Critères non conformes : {d['comptes']['NC']}",
          f"- Critères non applicables : {d['comptes']['NA']}", "",
          "Avec un taux global compris entre 50 % et 100 %, le site est partiellement conforme au RGAA. "
          f"Les {len(par_priorite['Haute'])} non-conformités de priorité haute bloquent des parcours essentiels "
          "(recherche, menu, ajout au panier, navigation au clavier) : leur correction est la première étape recommandée.", ""]
    l += ["## Contexte et périmètre", "",
          "### Objectif", "",
          "Mesurer la conformité de la boutique en ligne au RGAA, identifier les obstacles rencontrés par les personnes "
          "en situation de handicap et proposer un plan de correction priorisé. L'audit porte sur l'interface web, "
          "consultée dans un navigateur, sur ordinateur et sur téléphone.", "",
          "### Échantillon", "",
          "| Page | Titre | Adresse |", "| --- | --- | --- |"]
    l += [f"| {p['id']} | {p['nom']} | {p['url']} |" for p in d["echantillon"]]
    l += ["", "### Environnement de test", "", d["environnement"] + ".", "",
          "### Outils", "",
          "Inspecteurs de code des navigateurs, [validateur HTML du W3C](https://validator.w3.org/nu/), "
          "analyseur de contraste de couleurs, extension axe DevTools, bookmarklets de vérification "
          "(titres, landmarks, alternatives).", "",
          "### Méthode", "",
          "Chaque critère du RGAA est évalué sur chaque page de l'échantillon, selon la "
          "[méthode technique officielle](https://accessibilite.numerique.gouv.fr/methode/). "
          "Un critère est non conforme dès qu'il l'est sur une page. Le détail figure dans la grille d'audit "
          "fournie avec ce rapport.", ""]
    l += ["## Résultats", "", "### Résultats par thématique", "",
          "| Thématique | Conformes | Non conformes | Non applicables |", "| --- | --- | --- | --- |"]
    for t in d["thematiques"]:
        s = [c["statut"] for c in t["criteres"]]
        l.append(f"| {t['numero']}. {t['nom']} | {s.count('C')} | {s.count('NC')} | {s.count('NA')} |")
    l += ["", "### Résultats par page", "",
          "| Page | Titre | Conformes | Non conformes | Non applicables | Taux |", "| --- | --- | --- | --- | --- | --- |"]
    l += [f"| {p['id']} | {p['nom']} | {p['C']} | {p['NC']} | {p['NA']} | {p['taux']} % |" for p in d["pagesNC"]]
    l += ["", "## Non-conformités et recommandations", "",
          "Les non-conformités sont classées par priorité, selon leur impact sur les utilisateurs et la fréquence "
          "des pages touchées.", ""]
    for priorite, liste in par_priorite.items():
        l += [f"### Priorité {priorite.lower()} ({len(liste)})", ""]
        for c in liste:
            l += [f"#### Critère {c['numero']} : {c['critere']}", "",
                  f"- Fiche officielle : {lien_critere(c)}",
                  f"- Pages concernées : {c['pages']}",
                  f"- Personnes impactées : {c['impacts']}",
                  f"- Constat : {c['constat']}",
                  f"- Recommandation : {c['recommandation']}", ""]
    l += ["## Suite à donner", "",
          "1. Corriger les non-conformités de priorité haute, puis moyenne et basse.",
          "2. Mettre à jour la déclaration d'accessibilité avec les résultats de cet audit.",
          "3. Intégrer les points de contrôle correspondants dans la recette des futurs développements.",
          "4. Réaliser un audit de contrôle sur le même échantillon après corrections.", ""]
    return "\n".join(l)


def declaration_md(d):
    nc = d["nonConformes"]
    l = ["ACME s'engage à rendre ses sites internet, intranet, extranet et ses progiciels accessibles conformément à "
         "l'[article 47 de la loi n° 2005-102 du 11 février 2005](https://www.legifrance.gouv.fr/loda/id/JORFTEXT000000809647).", "",
         "Cette déclaration d'accessibilité s'applique à la boutique en ligne https://acme.example/.", "",
         "## État de conformité", "",
         f"La boutique en ligne https://acme.example/ est partiellement conforme avec le "
         f"[référentiel général d'amélioration de l'accessibilité (RGAA), version 4.1.2](https://accessibilite.numerique.gouv.fr/), "
         "en raison des non-conformités énumérées ci-dessous.", "",
         "## Résultats des tests", "",
         f"L'audit de conformité réalisé par {d['auditeur']} révèle que :", "",
         f"- {d['taux']} % des critères du RGAA version 4.1.2 sont respectés ;",
         f"- le taux moyen de conformité du service en ligne s'élève à {d['tauxMoyen']} %.", "",
         "## Contenus non accessibles", "",
         "### Non-conformité", "",
         "Liste des critères non respectés :", ""]
    l += [f"- {lien_critere(c)} : {c['constat']}" for c in nc]
    l += ["", "### Dérogations pour charge disproportionnée", "", "Aucune.", "",
          "### Contenus non soumis à l'obligation d'accessibilité", "", "Aucun.", "",
          "## Établissement de cette déclaration d'accessibilité", "",
          "Cette déclaration a été établie le 1er décembre 2026 (date fictive).", "",
          "### Technologies utilisées pour la réalisation du site", "", "- HTML", "- CSS", "- JavaScript", "- WAI-ARIA", "",
          "### Environnement de test", "",
          "Les vérifications de restitution de contenus ont été réalisées sur la base des combinaisons suivantes "
          "de navigateurs web et de lecteurs d'écran :", ""]
    l += [f"- {x.strip()}" for x in d["environnement"].split(";")]
    l += ["", "### Outils pour évaluer l'accessibilité", "",
          "- Inspecteurs de code des navigateurs", "- [Validateur HTML du W3C](https://validator.w3.org/nu/)",
          "- Analyseur de contraste de couleurs", "- Extension axe DevTools", "",
          "### Pages du site ayant fait l'objet de la vérification de conformité", ""]
    l += [f"- {p['nom']} : {p['url']}" for p in d["echantillon"]]
    l += ["", "## Retour d'information et contact", "",
          "Si vous n'arrivez pas à accéder à un contenu ou à un service, vous pouvez contacter le responsable de "
          "la boutique en ligne pour être orienté vers une alternative accessible ou obtenir le contenu sous une autre forme :", "",
          "- formulaire de contact : https://acme.example/contact (adresse fictive) ;",
          "- adresse postale : ACME, Service accessibilité, 1 rue de l'Exemple, 75000 Paris (adresse fictive).", "",
          "## Voies de recours", "",
          "Si vous constatez un défaut d'accessibilité vous empêchant d'accéder à un contenu ou une fonctionnalité "
          "du site, que vous nous le signalez et que vous ne parvenez pas à obtenir une réponse de notre part, vous "
          "êtes en droit de faire parvenir vos doléances ou une demande de saisine au Défenseur des droits.", "",
          "Plusieurs moyens sont à votre disposition :", "",
          "- écrire un message au Défenseur des droits via le [formulaire en ligne](https://formulaire.defenseurdesdroits.fr/) ;",
          "- contacter le délégué du Défenseur des droits dans votre région ([site du Défenseur des droits](https://www.defenseurdesdroits.fr/)) ;",
          "- envoyer un courrier par la poste (gratuit, ne pas mettre de timbre) : Défenseur des droits, Libre réponse 71120, 75342 Paris CEDEX 07.", ""]
    return "\n".join(l)


DOCUMENTS = {
    "schema-pluriannuel-acme": "Schéma pluriannuel de mise en accessibilité 2027-2029 – ACME (exemple fictif)",
    "rapport-audit-acme": "Rapport d'audit RGAA 4.1.2 – boutique en ligne ACME (exemple fictif)",
    "declaration-accessibilite-acme": "Déclaration d'accessibilité – boutique en ligne ACME (exemple fictif)",
}


def ecrire_documents(donnees, sortie):
    includes = RACINE / "src/_includes"
    (includes / "rapport-audit-acme.md").write_text(rapport_md(donnees), encoding="utf-8")
    (includes / "declaration-accessibilite-acme.md").write_text(declaration_md(donnees), encoding="utf-8")
    for nom, titre in DOCUMENTS.items():
        for extension in ("docx", "odt"):
            subprocess.run(
                ["pandoc", str(includes / f"{nom}.md"), "-o", str(sortie / f"{nom}.{extension}"),
                 "--shift-heading-level-by=-1", "--metadata", "lang=fr-FR",
                 "--metadata", f"title={titre}", "--metadata", f"author={donnees['auditeur']}"],
                check=True,
            )


if __name__ == "__main__":
    donnees = construire_donnees()
    (RACINE / "src/_data/acme.json").write_text(json.dumps(donnees, ensure_ascii=False, indent=1), encoding="utf-8")
    sortie = RACINE / "src/exemples/fichiers"
    sortie.mkdir(parents=True, exist_ok=True)
    ecrire_xlsx(donnees, sortie / "grille-audit-acme.xlsx")
    ecrire_documents(donnees, sortie)
    print(f"Taux de conformité ACME : {donnees['taux']} % (moyen {donnees['tauxMoyen']} %) ({donnees['comptes']})")
