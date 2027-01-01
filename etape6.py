from pathlib import Path

import matplotlib.pyplot as plt
import numpy as np
from facenet_pytorch import MTCNN, InceptionResnetV1
from sklearn.datasets import fetch_lfw_pairs, get_data_home

from etape4 import SEUIL, photo_vers_embedding, similarite_cosinus

NOMBRE = 25  # paires de chaque type
LFW = Path(get_data_home()) / "lfw_home"  # hors du projet, donc jamais sur GitHub


def lire_paires(texte):
    """Renvoie une liste de (label, photo 1, photo 2). Label 1 = même personne."""
    paires = []
    for ligne in texte.splitlines()[1:]:  # la première ligne donne le nombre de paires
        mots = ligne.split()
        if len(mots) == 3:  # nom, numéro, numéro
            nom, i, j = mots
            paires.append((1, chemin_photo(nom, i), chemin_photo(nom, j)))
        elif len(mots) == 4:  # nom, numéro, autre nom, numéro
            nom1, i, nom2, j = mots
            paires.append((0, chemin_photo(nom1, i), chemin_photo(nom2, j)))
    return paires


def chemin_photo(nom, numero):
    return str(LFW / "lfw" / nom / f"{nom}_{int(numero):04d}.jpg")


def calculer_scores(paires, detecteur, modele):
    """Renvoie les labels, les scores et le nombre de paires refusées."""
    labels, scores, refus = [], [], 0
    for label, photo1, photo2 in paires:
        try:
            a = photo_vers_embedding(photo1, detecteur, modele)
            b = photo_vers_embedding(photo2, detecteur, modele)
        except ValueError:  # aucun visage, ou plusieurs
            refus += 1
            continue
        # À TOI (1) : ajoute label à labels, et la similarité de a et b à scores
        labels.append(label)
        scores.append(similarite_cosinus(a, b))

    return np.array(labels), np.array(scores), refus


def compter_erreurs(labels, scores, seuil):
    acceptees = scores >= seuil  # tableau de True / False
    # À TOI (2) : compte les paires acceptées alors que label vaut 0
    fausses_acceptations = 0
    for i in range(len(labels)):
        if labels[i] == 0 and acceptees[i]:
            fausses_acceptations += 1

    # À TOI (3) : compte les paires refusées par le seuil alors que label vaut 1
    faux_rejets = 0
    for i in range(len(labels)):
        if labels[i] == 1 and not acceptees[i]:
            faux_rejets += 1
    return int(fausses_acceptations), int(faux_rejets)


if __name__ == "__main__":
    print("Préparation de LFW (181 Mo à télécharger la première fois)...")
    fetch_lfw_pairs(subset="train", funneled=False, resize=0.1)
    paires = lire_paires((LFW / "pairsDevTrain.txt").read_text(encoding="utf-8"))

    # Tirage au hasard, mais toujours le même grâce à la graine 0
    hasard = np.random.default_rng(0)
    choix = []
    for type_paire in (1, 0):
        groupe = [paire for paire in paires if paire[0] == type_paire]
        for i in hasard.choice(len(groupe), NOMBRE, replace=False):
            choix.append(groupe[i])

    print(f"Calcul des scores de {len(choix)} paires...")
    detecteur = MTCNN(keep_all=True, min_face_size=40)
    modele = InceptionResnetV1(pretrained="vggface2").eval()
    labels, scores, refus = calculer_scores(choix, detecteur, modele)

    memes, differentes = scores[labels == 1], scores[labels == 0]
    print(f"Paires sans score (aucun ou plusieurs visages) : {refus}")
    for nom, s in (("Même personne", memes), ("Personnes différentes", differentes)):
        print(f"{nom} : {len(s)} paires, min {s.min():.3f}, moyenne {s.mean():.3f}, max {s.max():.3f}")

    fausses_acceptations, faux_rejets = compter_erreurs(labels, scores, SEUIL)
    print(f"Au seuil {SEUIL} :")
    print(f"  fausses acceptations : {fausses_acceptations} sur {len(differentes)}")
    print(f"  faux rejets : {faux_rejets} sur {len(memes)}")

    cases = np.linspace(-0.4, 1, 29)
    plt.hist(differentes, cases, alpha=0.7, color="#eb6834", label="personnes différentes")
    plt.hist(memes, cases, alpha=0.7, color="#2a78d6", label="même personne")
    plt.axvline(SEUIL, color="black", linestyle="--", label=f"seuil {SEUIL}")
    plt.xlabel("Similarité cosinus")
    plt.ylabel("Nombre de paires")
    plt.legend()
    plt.show()