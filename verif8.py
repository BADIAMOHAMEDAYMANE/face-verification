import re
from pathlib import Path

import numpy as np

from etape4 import SEUIL
from etape7 import charger_scores
from etape8 import lignes_rapport, precision_attendue, precision_rappel

# 1. Au seuil 0,6 : 3 vraies acceptations, 1 fausse acceptation, 2 faux rejets
labels = np.array([1, 1, 1, 1, 1, 0, 0, 0])
scores = np.array([0.9, 0.8, 0.6, 0.5, 0.3, 0.7, 0.2, 0.1])
precision, rappel = precision_rappel(labels, scores, 0.6)
assert abs(precision - 3 / 4) < 1e-9, f"Précision de 0.75 attendue, {precision} obtenue"
assert abs(rappel - 3 / 5) < 1e-9, f"Rappel de 0.6 attendu, {rappel} obtenu"
print("Précision et rappel : OK")

# 2. Sur 1000 comparaisons : 100 même personne (80 acceptées), 900 autres (9 acceptées)
p = precision_attendue(rappel=0.8, far=0.01, part_memes=0.1)
assert abs(p - 80 / 89) < 1e-9, f"Précision de {80 / 89:.3f} attendue, {p:.3f} obtenue"
print("Précision attendue : OK")

# 3. Le rapport
assert SEUIL == 0.59, "Mets SEUIL = 0.59 dans etape4.py"
rapport = Path("RAPPORT.md").read_text(encoding="utf-8")
reste = rapport.count("À TOI")
assert reste == 0, f"Il reste {reste} partie(s) « À TOI » dans RAPPORT.md"
for ligne in lignes_rapport(*charger_scores("test"), SEUIL):
    assert ligne in rapport, f"Ligne absente ou différente dans RAPPORT.md : {ligne}"
images = re.findall(r"!\[[^\]]*\]\(([^)]*)\)", rapport) + re.findall(r"<img", rapport)
assert images == ["evaluation.png"], f"Seule evaluation.png est permise : {images}"
assert Path("evaluation.png").exists(), "Lance d'abord python etape8.py"
print("Rapport : OK")

print("Étape 8 réussie !")
