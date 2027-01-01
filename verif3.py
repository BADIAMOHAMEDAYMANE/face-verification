import cv2
import numpy as np

from etape3 import aligner_visage


def position(visage, canal):
    """Centre (x, y) du point rouge (canal 0) ou bleu (canal 2)."""
    lignes, colonnes = np.nonzero(visage[..., canal] > 100)
    assert len(lignes) > 0, "Un œil a disparu : vérifie le recadrage"
    return colonnes.mean(), lignes.mean()


# Faux visage penché : un œil rouge à gauche, un œil bleu plus bas à droite
image = np.zeros((400, 400, 3), np.uint8)
cv2.circle(image, (100, 230), 8, (255, 0, 0), -1)
cv2.circle(image, (200, 270), 8, (0, 0, 255), -1)
yeux = np.array([[100, 230], [200, 270]])

visage = aligner_visage(image, np.array([50, 150, 250, 350]), yeux)
assert visage.shape == (160, 160, 3), "Le visage doit mesurer 160 x 160"
print("Taille : OK")

(x_rouge, y_rouge), (x_bleu, y_bleu) = position(visage, 0), position(visage, 2)
assert abs(y_rouge - y_bleu) < 2, "Les yeux ne sont pas à la même hauteur : vérifie l'angle"
print("Yeux horizontaux : OK")

message = "Mauvais recadrage : vérifie la marge et la découpe"
assert abs((x_bleu - x_rouge) - 69) < 3 and abs(y_rouge - 80) < 3, message
print("Recadrage avec marge : OK")

# Visages collés aux bords de la photo : la boîte dépasse
for boite in ([-20, -20, 100, 100], [300, 300, 420, 420]):
    visage = aligner_visage(image, np.array(boite), yeux)
    assert visage.shape == (160, 160, 3)
print("Visage au bord : OK")

print("Étape 3 réussie !")