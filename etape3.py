import cv2
import matplotlib.pyplot as plt
import numpy as np
from facenet_pytorch import MTCNN

from etape1 import lire_image
from etape2 import trouver_visage

TAILLE = 160  # taille d'entrée attendue par FaceNet
MARGE = 0.125  # on ajoute 12,5 % de la taille du visage de chaque côté


def aligner_visage(image, boite, reperes):
    hauteur, largeur = image.shape[:2]
    x1, y1, x2, y2 = [float(v) for v in boite]

    # 1. Angle de la ligne des yeux
    oeil_gauche, oeil_droit = reperes[0], reperes[1]  # gauche et droite de la photo
    dx = float(oeil_droit[0] - oeil_gauche[0])
    dy = float(oeil_droit[1] - oeil_gauche[1])
    angle = float(np.degrees(np.arctan2(dy, dx))) # À TOI (1) : remplace 0.0 par l'angle en degrés (np.arctan2, np.degrees)

    # 2. Rotation autour du centre de la boîte : le visage reste donc à sa place
    centre = ((x1 + x2) / 2, (y1 + y2) / 2)
    matrice = cv2.getRotationMatrix2D(centre, angle, 1.0)
    droite = cv2.warpAffine(
        image, matrice, (largeur, hauteur), borderMode=cv2.BORDER_REPLICATE
    )

    # 3. Boîte agrandie avec la marge, sans jamais sortir de la photo
    marge_x = (x2 - x1) * MARGE
    marge_y = (y2 - y1) * MARGE
    gauche = int(max(x1 - marge_x, 0))
    haut = int(max(y1 - marge_y, 0))
    # À TOI (2) : calcule bas et droit sur le même modèle, avec min(), hauteur et largeur
    droit = int(min(x2 + marge_x, largeur))
    bas = int(min(y2 + marge_y, hauteur))

    # 4. Recadrage, puis mise à la taille
    # À TOI (3) : découpe le visage dans « droite » (rappel : tableau[lignes, colonnes])
    visage = droite[haut:bas, gauche:droit]
    return cv2.resize(visage, (TAILLE, TAILLE), interpolation=cv2.INTER_AREA)


if __name__ == "__main__":
    detecteur = MTCNN(keep_all=True, min_face_size=40)
    image = lire_image("photos/moi.jpeg")
    boite, reperes = trouver_visage(image, detecteur)
    visage = aligner_visage(image, boite, reperes)
    print("Dimensions du visage :", visage.shape)

    plt.imshow(visage)
    plt.show()