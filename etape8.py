import matplotlib.pyplot as plt
import numpy as np
from scipy.stats import beta
from sklearn.metrics import precision_score, recall_score

from etape4 import SEUIL
from etape6 import compter_erreurs
from etape7 import FAR_MAX, calculer_auc, charger_scores, taux_erreurs


def precision_rappel(labels, scores, seuil):
    # À TOI (1) : remplace les zéros par 1 quand le score atteint ou dépasse le seuil
    decisions = np.zeros(len(scores), int)
    decisions[scores >= seuil] = 1
    # À TOI (2) : utilise precision_score et recall_score
    precision = precision_score(labels, decisions)
    rappel = recall_score(labels, decisions)
    return float(precision), float(rappel)


def precision_attendue(rappel, far, part_memes):
    """Précision si une part `part_memes` des comparaisons concerne la même personne."""
    vraies_acceptations = part_memes * rappel
    # À TOI (3) : même calcul pour les personnes différentes, avec leur part et far
    fausses_acceptations = (1 - part_memes) * far
    return vraies_acceptations / (vraies_acceptations + fausses_acceptations)


def borne_haute(erreurs, total):
    """Taux réel maximal encore compatible avec ces erreurs (confiance de 95 %)."""
    return float(beta.ppf(0.95, erreurs + 1, total - erreurs))


def lignes_rapport(labels, scores, seuil):
    """Tableau de résultats en Markdown, à coller dans RAPPORT.md."""
    fausses, rejets = compter_erreurs(labels, scores, seuil)
    far, frr = taux_erreurs(labels, scores, seuil)
    precision, rappel = precision_rappel(labels, scores, seuil)
    differentes, memes = int(np.sum(labels == 0)), int(np.sum(labels == 1))
    return [
        "| Mesure sur les paires de test | Résultat |",
        "|---|---|",
        f"| Seuil | {seuil:.2f} |",
        f"| AUC | {calculer_auc(labels, scores):.4f} |",
        f"| Fausses acceptations | {fausses} sur {differentes} ({far:.2%}) |",
        f"| Borne haute à 95 % | {borne_haute(fausses, differentes):.2%} |",
        f"| Faux rejets | {rejets} sur {memes} ({frr:.2%}) |",
        f"| Précision | {precision:.2%} |",
        f"| Rappel | {rappel:.2%} |",
    ]


def enregistrer_figure(labels, scores, seuil, fichier):
    """Histogramme des scores de test : aucune photo, aucun nom."""
    fig, ax = plt.subplots(figsize=(8, 4.5), layout="constrained")
    cases = np.linspace(-0.4, 1, 57)
    for label, couleur, nom in (
        (0, "#eb6834", "personnes différentes"),
        (1, "#2a78d6", "même personne"),
    ):
        ax.hist(scores[labels == label], cases, alpha=0.7, color=couleur, label=nom)
    ax.axvline(seuil, color="black", linestyle="--", label=f"seuil {seuil:.2f}")
    ax.set(xlabel="Similarité cosinus", ylabel="Nombre de paires de test")
    ax.legend(loc="upper left")
    fig.savefig(fichier, dpi=150)


if __name__ == "__main__":
    labels, scores = charger_scores("test")

    print(f"\nFAR_MAX choisi : {FAR_MAX:.1%}\n")
    print("\n".join(lignes_rapport(labels, scores, SEUIL)))

    _, rappel = precision_rappel(labels, scores, SEUIL)
    fausses, _ = compter_erreurs(labels, scores, SEUIL)
    far_prudent = borne_haute(fausses, int(np.sum(labels == 0)))
    print(f"\nPrécision si le taux de fausse acceptation réel était de {far_prudent:.2%} :")
    for part in (0.5, 0.1, 0.01):
        p = precision_attendue(rappel, far_prudent, part)
        print(f"  {part:.0%} de paires « même personne » : précision {p:.1%}")

    enregistrer_figure(labels, scores, SEUIL, "evaluation.png")
    print("\nFigure enregistrée : evaluation.png")