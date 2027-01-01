import numpy as np
import torch
from facenet_pytorch import MTCNN, InceptionResnetV1

from etape1 import lire_image
from etape2 import trouver_visage
from etape3 import aligner_visage

SEUIL = 0.59  # provisoire : on le mesurera à l'étape d'évaluation


def calculer_embedding(visage, modele):
    pixels = visage.astype(np.float32)
    # À TOI (1) : ramène les pixels de 0..255 à environ -1..1 : enlève 127.5, divise par 128
    pixels = (pixels - 127.5) / 128
    normalise = pixels

    # PyTorch attend (nombre d'images, couleurs, hauteur, largeur)
    lot = torch.from_numpy(normalise).permute(2, 0, 1).unsqueeze(0)
    with torch.inference_mode():  # on utilise le réseau, on ne l'entraîne pas
        return modele(lot)[0].numpy()


def similarite_cosinus(a, b):
    # À TOI (2) : renvoie a·b / (‖a‖ × ‖b‖), avec np.dot et np.linalg.norm
    return np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b))


def photo_vers_embedding(chemin, detecteur, modele):
    """Enchaîne les étapes 1 à 4 pour une photo."""
    image = lire_image(chemin)
    boite, reperes = trouver_visage(image, detecteur)
    visage = aligner_visage(image, boite, reperes)
    return calculer_embedding(visage, modele)


if __name__ == "__main__":
    detecteur = MTCNN(keep_all=True, min_face_size=40)
    modele = InceptionResnetV1(pretrained="vggface2").eval()

    reference = photo_vers_embedding("photos/moi.jpeg", detecteur, modele)
    for chemin in ["photos/moi2.jpeg", "photos/autre.jpeg"]:
        embedding = photo_vers_embedding(chemin, detecteur, modele)
        score = similarite_cosinus(reference, embedding)
        # À TOI (3) : meme_personne doit être vrai si score atteint ou dépasse SEUIL
        meme_personne = score >= SEUIL
        decision = "même personne probable" if meme_personne else "personnes différentes"
        print(f"moi.jpeg / {chemin} : {score:.3f} -> {decision}")