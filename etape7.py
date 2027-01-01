import sys
from pathlib import Path

import matplotlib.pyplot as plt
import numpy as np
from facenet_pytorch import MTCNN, InceptionResnetV1
from sklearn.metrics import roc_auc_score, roc_curve

from etape6 import LFW, calculer_scores, compter_erreurs, lire_paires

FAR_MAX = 0.001  # part maximale de fausses acceptations : ton choix, après le réglage
SEUILS = np.arange(101) / 100  # 0.00, 0.01, ... 1.00

# Deux listes officielles de LFW, sans aucune personne en commun
PARTIES = {"reglage": "pairsDevTrain.txt", "test": "pairsDevTest.txt"}


def taux_erreurs(labels, scores, seuil):
    """Renvoie (taux de fausse acceptation, taux de faux rejet), entre 0 et 1."""
    fausses_acceptations, faux_rejets = compter_erreurs(labels, scores, seuil)
    nb_negatifs = np.sum(labels == 0)
    nb_positifs = np.sum(labels == 1)
    taux_fausse_acceptation = fausses_acceptations / nb_negatifs
    taux_faux_rejet = faux_rejets / nb_positifs
    return float(taux_fausse_acceptation), float(taux_faux_rejet)


def choisir_seuil(labels, scores, far_max):
    """Renvoie le plus petit seuil qui respecte far_max."""
    for seuil in SEUILS:
        far, _ = taux_erreurs(labels, scores, seuil)
        if far <= far_max:
            return float(seuil)
    raise ValueError("Aucun seuil ne respecte cette limite")


def calculer_auc(labels, scores):
    return float(roc_auc_score(labels, scores))


def charger_scores(partie):
    """Calcule les scores une seule fois, puis les relit dans un fichier."""
    fichier = Path(f"scores_{partie}.npz")  # des labels et des scores, rien d'autre
    paires = lire_paires((LFW / PARTIES[partie]).read_text(encoding="utf-8"))
    if not fichier.exists():
        detecteur = MTCNN(keep_all=True, min_face_size=40)
        modele = InceptionResnetV1(pretrained="vggface2").eval()
        labels, scores = [], []
        for debut in range(0, len(paires), 100):
            print(f"  {debut} paires traitées sur {len(paires)}", flush=True)
            l, s, _ = calculer_scores(paires[debut : debut + 100], detecteur, modele)
            labels.extend(l)
            scores.extend(s)
        np.savez(fichier, labels=labels, scores=scores)

    donnees = np.load(fichier)
    labels, scores = donnees["labels"].astype(int), donnees["scores"]
    for label, nom in ((1, "Même personne"), (0, "Personnes différentes")):
        total = sum(paire[0] == label for paire in paires)
        n = int(np.sum(labels == label))
        refus = total - n
        print(f"{nom} : {n} scores, {refus} paires sans score ({refus / total:.0%})")
    return labels, scores


def afficher_erreurs(labels, scores, seuil):
    fausses, rejets = compter_erreurs(labels, scores, seuil)
    far, frr = taux_erreurs(labels, scores, seuil)
    print(
        f"  seuil {seuil:.2f} : {fausses} fausses acceptations ({far:.2%}), "
        f"{rejets} faux rejets ({frr:.2%})"
    )


def tracer(labels, scores, seuil, titre):
    taux = np.array([taux_erreurs(labels, scores, s) for s in SEUILS])
    fig, (gauche, droite) = plt.subplots(1, 2, figsize=(11, 4.5), layout="constrained")
    fig.suptitle(titre)

    gauche.plot(SEUILS, taux[:, 0], color="#eb6834", label="fausses acceptations")
    gauche.plot(SEUILS, taux[:, 1], color="#2a78d6", label="faux rejets")
    gauche.axvline(seuil, color="black", linestyle="--", label=f"seuil {seuil:.2f}")
    gauche.set(xlabel="Seuil", ylabel="Taux d'erreur", ylim=(0, 0.2))
    gauche.legend(loc="upper center")

    x, y, _ = roc_curve(labels, scores)
    droite.plot(x, y, color="#2a78d6", label="courbe ROC (zoom)")
    far, frr = taux_erreurs(labels, scores, seuil)
    droite.plot(far, 1 - frr, "o", color="black", label=f"seuil {seuil:.2f}")
    droite.set(xlabel="Taux de fausse acceptation", ylabel="Taux de vraie acceptation")
    droite.set(xlim=(-0.002, 0.05), ylim=(0.8, 1.005))
    droite.legend(loc="lower right")
    plt.show()


if __name__ == "__main__":
    mode_test = sys.argv[1:] == ["test"]

    print("Paires de réglage")
    labels, scores = charger_scores("reglage")
    print(f"AUC : {calculer_auc(labels, scores):.4f}")
    for far_max in (0.01, 0.005, 0.001):
        print(f"Au plus {far_max:.1%} de fausses acceptations :")
        afficher_erreurs(labels, scores, choisir_seuil(labels, scores, far_max))
    seuil = choisir_seuil(labels, scores, FAR_MAX)
    print(f"Seuil retenu avec FAR_MAX = {FAR_MAX:.1%} : {seuil:.2f}")

    if mode_test:
        print("\nPaires de test, jamais utilisées pour choisir le seuil")
        labels, scores = charger_scores("test")
        print(f"AUC : {calculer_auc(labels, scores):.4f}")
        afficher_erreurs(labels, scores, seuil)

    tracer(labels, scores, seuil, "Test" if mode_test else "Réglage")