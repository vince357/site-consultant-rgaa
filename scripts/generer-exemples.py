"""Génère les exemples de livrables pour la société fictive ACME.

Produit :
- src/_data/acme.json : données de la grille, utilisées par les pages HTML ;
- src/exemples/fichiers/grille-audit-acme.xlsx : grille d'audit complète ;
- src/exemples/fichiers/schema-pluriannuel-acme.docx et .odt : schéma
  pluriannuel, à partir de src/_includes/schema-pluriannuel-acme.md.

Usage : python3 scripts/generer-exemples.py   (nécessite openpyxl et pandoc)
Le résultat est versionné : il n'est à relancer qu'après modification.
"""

import json
import subprocess
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.worksheet.table import Table, TableStyleInfo

RACINE = Path(__file__).resolve().parent.parent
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

NON_APPLICABLES = {
    "1.4", "1.5", "1.6", "1.7", "1.9", "2.1", "2.2",
    "4.1", "4.2", "4.3", "4.4", "4.5", "4.6", "4.7", "4.8", "4.9", "4.10", "4.11", "4.12", "4.13",
    "5.1", "5.2", "5.3", "5.8", "8.7", "8.8", "8.10", "9.4", "10.13", "10.14",
    "12.10", "13.1", "13.3", "13.4", "13.5", "13.6", "13.7", "13.10", "13.12",
}

LIBELLES = {"C": "Conforme", "NC": "Non conforme", "NA": "Non applicable"}


def construire_donnees():
    criteres = []
    for c in CRITERES["criteres"]:
        num = c["numero"]
        statut = "NC" if num in NON_CONFORMES else "NA" if num in NON_APPLICABLES else "C"
        entree = {**c, "statut": statut, "libelleStatut": LIBELLES[statut]}
        if statut == "NC":
            pages, constat, reco, priorite = NON_CONFORMES[num]
            entree.update(pages=pages, constat=constat, recommandation=reco, priorite=priorite)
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
        "environnement": "NVDA 2026.3 et Firefox ; VoiceOver et Safari (macOS et iOS) ; JAWS 2026 et Chrome",
        "source": CRITERES["source"],
        "echantillon": [{"id": i, "nom": n, "url": u} for i, n, u in ECHANTILLON],
        "comptes": comptes,
        "taux": str(taux).replace(".", ","),
        "thematiques": thematiques,
        "nonConformes": [c for c in criteres if c["statut"] == "NC"],
    }


def ecrire_xlsx(donnees, chemin):
    classeur = Workbook()
    gras = Font(bold=True)
    entete = PatternFill("solid", fgColor="1D5C3A")
    blanc_gras = Font(bold=True, color="FFFFFF")
    retour = Alignment(wrap_text=True, vertical="top")

    synthese = classeur.active
    synthese.title = "Synthèse"
    lignes = [
        ("Grille d'audit RGAA – exemple fictif",),
        (),
        ("Société", donnees["societe"]),
        ("Site audité", donnees["site"]),
        ("Référentiel", donnees["referentiel"]),
        ("Date de l'audit", donnees["dateAudit"]),
        ("Environnement de test", donnees["environnement"]),
        (),
        ("Critères conformes", donnees["comptes"]["C"]),
        ("Critères non conformes", donnees["comptes"]["NC"]),
        ("Critères non applicables", donnees["comptes"]["NA"]),
        ("Taux de conformité", f"{donnees['taux']} %"),
        (),
        ("Calcul : critères conformes / (critères conformes + critères non conformes).",),
        ("Intitulés des critères : " + donnees["source"],),
        ("Document d'exemple : la société ACME, son site et les résultats sont fictifs.",),
    ]
    for ligne in lignes:
        synthese.append(list(ligne))
    synthese["A1"].font = Font(bold=True, size=14)
    for cellule in synthese["A"][2:12]:
        cellule.font = gras
    synthese.column_dimensions["A"].width = 28
    synthese.column_dimensions["B"].width = 80

    echantillon = classeur.create_sheet("Échantillon")
    echantillon.append(["Identifiant", "Page", "Adresse"])
    for p in donnees["echantillon"]:
        echantillon.append([p["id"], p["nom"], p["url"]])
    for largeur, col in zip((12, 28, 60), "ABC"):
        echantillon.column_dimensions[col].width = largeur
    echantillon.add_table(Table(displayName="Echantillon", ref=f"A1:C{len(donnees['echantillon']) + 1}",
                                tableStyleInfo=TableStyleInfo(name="TableStyleMedium7", showRowStripes=True)))

    grille = classeur.create_sheet("Grille")
    colonnes = ["Critère", "Thématique", "Intitulé du critère", "Résultat", "Pages concernées",
                "Constat", "Recommandation", "Priorité"]
    grille.append(colonnes)
    for t in donnees["thematiques"]:
        for c in t["criteres"]:
            grille.append([c["numero"], c["thematique"], c["critere"], c["libelleStatut"],
                           c.get("pages", ""), c.get("constat", ""), c.get("recommandation", ""), c.get("priorite", "")])
    for col, largeur in zip("ABCDEFGH", (9, 22, 60, 16, 16, 55, 55, 10)):
        grille.column_dimensions[col].width = largeur
    for ligne in grille.iter_rows(min_row=2):
        for cellule in ligne:
            cellule.alignment = retour
    for cellule in grille[1]:
        cellule.font = blanc_gras
        cellule.fill = entete
    grille.freeze_panes = "A2"
    grille.add_table(Table(displayName="Grille", ref=f"A1:H{grille.max_row}",
                           tableStyleInfo=TableStyleInfo(name="TableStyleLight1", showRowStripes=True)))

    classeur.properties.title = "Grille d'audit RGAA – ACME (exemple fictif)"
    classeur.properties.language = "fr-FR"
    classeur.save(chemin)


def ecrire_schema(sortie):
    source = RACINE / "src/_includes/schema-pluriannuel-acme.md"
    for extension in ("docx", "odt"):
        subprocess.run(
            ["pandoc", str(source), "-o", str(sortie / f"schema-pluriannuel-acme.{extension}"),
             "--shift-heading-level-by=-1", "--metadata", "lang=fr-FR",
             "--metadata", "title=Schéma pluriannuel de mise en accessibilité 2027-2029 – ACME (exemple fictif)"],
            check=True,
        )


if __name__ == "__main__":
    donnees = construire_donnees()
    (RACINE / "src/_data/acme.json").write_text(json.dumps(donnees, ensure_ascii=False, indent=1), encoding="utf-8")
    sortie = RACINE / "src/exemples/fichiers"
    sortie.mkdir(parents=True, exist_ok=True)
    ecrire_xlsx(donnees, sortie / "grille-audit-acme.xlsx")
    ecrire_schema(sortie)
    print(f"Taux de conformité ACME : {donnees['taux']} % ({donnees['comptes']})")
