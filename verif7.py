import numpy as np

from etape6 import LFW, lire_paires
from etape7 import PARTIES, calculer_auc, choisir_seuil, taux_erreurs

# 4 paires « même personne », puis 5 paires « personnes différentes »
labels = np.array([1, 1, 1, 1, 0, 0, 0, 0, 0])
scores = np.array([0.9, 0.8, 0.7, 0.355, 0.455, 0.255, 0.155, 0.055, 0.0])

# 1. Les taux, calculés à la main
far, frr = taux_erreurs(labels, scores, 0.4)
assert abs(far - 1 / 5) < 1e-9, f"Fausse acceptation : 1 sur 5 attendu, {far} obtenu"
assert abs(frr - 1 / 4) < 1e-9, f"Faux rejet : 1 sur 4 attendu, {frr} obtenu"
print("Taux d'erreur : OK")

# 2. Le seuil : le plus petit qui respecte la limite
for far_max, attendu in ((0.2, 0.26), (0.0, 0.46)):
    seuil = choisir_seuil(labels, scores, far_max)
    assert abs(seuil - attendu) < 1e-9, f"Seuil {attendu} attendu, {seuil} obtenu"
print("Choix du seuil : OK")

# 3. L'AUC : 19 des 20 couples (même, différent) sont dans le bon ordre
auc = calculer_auc(labels, scores)
assert abs(auc - 19 / 20) < 1e-9, f"AUC de 0.95 attendue, {auc} obtenue"
print("AUC : OK")

# 4. Aucune personne en commun entre le réglage et le test
personnes = []
for fichier in PARTIES.values():
    paires = lire_paires((LFW / fichier).read_text(encoding="utf-8"))
    chemins = [chemin for paire in paires for chemin in paire[1:]]
    personnes.append({chemin.split("/")[-2] for chemin in chemins})
assert not personnes[0] & personnes[1], "Une personne est dans les deux parties"
print("Réglage et test séparés : OK")

print("Étape 7 réussie !")