import cv2
import numpy as np
from etape1 import lire_image

rouge = np.zeros((10, 10, 3), np.uint8)
rouge[:] = (0, 0, 255)  # du rouge, écrit en BGR
cv2.imwrite("rouge.png", rouge)
assert lire_image("rouge.png")[0, 0].tolist() == [255, 0, 0], "Couleurs inversées"

try:
    lire_image("inexistant.jpg")
except ValueError as erreur:
    print("Message d'erreur :", erreur)
else:
    raise AssertionError("Un fichier absent doit lever ValueError")

print("Étape 1 réussie !")