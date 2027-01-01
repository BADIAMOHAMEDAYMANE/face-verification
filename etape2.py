import cv2
import matplotlib.pyplot as plt
import numpy as np
from facenet_pytorch import MTCNN

from etape1 import lire_image

CONFIANCE_MIN = 0.95


def trouver_visage(image, detecteur):
    boites, scores, reperes = detecteur.detect(image, landmarks=True)

    # À TOI (1) : si boites vaut None, lève une ValueError "Aucun visage trouvé"
    if boites is None:
        raise ValueError("Aucun visage trouvé")
    # Positions des visages dont la confiance est suffisante, par exemple [0] ou [0, 2]
    gardes = np.flatnonzero(scores >= CONFIANCE_MIN)

    # À TOI (2) : si gardes est vide, lève la même ValueError
    if len(gardes) == 0:
        raise ValueError("Aucun visage trouvé avec une confiance suffisante")
    # À TOI (3) : si gardes contient plusieurs visages, lève une ValueError qui dit combien
    if len(gardes) > 1:
        raise ValueError(f"Plusieurs visages trouvés avec une confiance suffisante : {len(gardes)}")

    i = gardes[0]
    return boites[i], reperes[i]


if __name__ == "__main__":
    detecteur = MTCNN(keep_all=True, min_face_size=40)
    image = lire_image("photos/moi.jpeg")
    boite, reperes = trouver_visage(image, detecteur)
    x1, y1, x2, y2 = boite.astype(int).tolist()
    print("Boîte :", x1, y1, x2, y2)

    dessin = image.copy()
    cv2.rectangle(dessin, (x1, y1), (x2, y2), (0, 255, 0), 4)
    # À TOI (4) : pour chaque point (x, y) de reperes, dessine un cercle avec cv2.circle

    plt.imshow(dessin)
    plt.show()