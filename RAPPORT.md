# Évaluation de la vérification faciale

## Résumé

L'application compare deux photos de visages fournies volontairement et indique si elles
montrent probablement la même personne. Sur les paires de test, au seuil 0.59, elle n'a
accepté à tort aucune des 400 paires de personnes différentes et a refusé à tort 16 des
373 paires de la même personne (4,29 %).

## Méthode

- Chaîne de calcul : OpenCV, détection du visage par MTCNN, redressement et recadrage
  en 160 x 160, FaceNet pré-entraîné sur VGGFace2, similarité cosinus.
- Données : Labeled Faces in the Wild (LFW), photos de presse de personnalités.
- Réglage du seuil : 2 200 paires (`pairsDevTrain`).
- Test : 1 000 autres paires (`pairsDevTest`), sans aucune personne en commun.
- Règle : le plus petit seuil qui respecte la part maximale de fausses acceptations.

## Choix du seuil

| Limite de fausses acceptations | Seuil | Fausses acceptations | Faux rejets |
|---|---|---|---|
| 1 % | 0.42 | 8 sur 863 | 5 sur 825 |
| 0,5 % | 0.47 | 4 sur 863 | 9 sur 825 |
| 0,1 % | 0.59 | 0 sur 863 | 47 sur 825 |

J'ai choisi la limite de 0,1 % avant de lancer le test, donc le seuil 0.59.

Accepter une autre personne à la place de la bonne est l'erreur la plus grave dans une
vérification d'identité. J'ai donc retenu la limite la plus stricte. En échange, j'accepte
plus de faux rejets : 47 sur 825 au réglage (5,70 %), contre 5 avec la limite de 1 %. Une
personne refusée à tort peut essayer une autre photo.

## Résultats

| Mesure sur les paires de test | Résultat |
|---|---|
| Seuil | 0.59 |
| AUC | 0.9988 |
| Fausses acceptations | 0 sur 400 (0.00%) |
| Borne haute à 95 % | 0.75% |
| Faux rejets | 16 sur 373 (4.29%) |
| Précision | 100.00% |
| Rappel | 95.71% |

![Scores des paires de test](evaluation.png)

- **Précision (100 %)** : toutes les paires acceptées pendant le test montraient bien la
  même personne.
- **Rappel (95,71 %)** : sur 373 paires de la même personne, 357 ont été reconnues.
- **0 fausse acceptation ne prouve pas un taux réel de 0 %.** Avec 400 paires seulement, le
  taux réel pourrait aller jusqu'à environ 0,75 % (confiance de 95 %). Avec ce taux, si
  seulement 1 % des comparaisons concernaient la même personne, la précision tomberait à
  56,4 %, car les fausses acceptations deviendraient presque aussi nombreuses que les vraies.

## Limites

- Sur les 1 000 paires de test, 227 n'ont pas de score, car une photo ne montre aucun
  visage, ou en montre plusieurs. Les taux ci-dessus ne les comptent pas.
- Le seuil 0.59 dépend de très peu de paires : une seule fausse acceptation de plus
  au réglage aurait dépassé la limite de 0,1 %.
- La précision dépend de la part de paires « même personne ». Ici, elle est proche
  de la moitié, mais elle peut être très différente dans un usage réel.
- Le seuil est valable seulement pour cette chaîne de calcul.
- Avec mes propres photos, deux images de moi ont obtenu 0,806, mais ma photo et celle d'une
  autre personne ont obtenu 0,489. Cette paire est bien refusée à 0.59, mais elle aurait été
  acceptée à tort avec les seuils 0.42 et 0.47. Ces deux comparaisons sont un exemple, pas
  une mesure.

## Biais possibles

- Les auteurs de LFW signalent peu d'enfants, très peu de personnes de plus de 80 ans
  et une part assez faible de femmes. Ils précisent que la base ne permet pas de
  conclusions solides par sous-groupe.
- Je n'ai mesuré aucun taux d'erreur par groupe. Un bon résultat moyen peut cacher
  des erreurs plus fréquentes pour certaines personnes.
- Le NIST a mesuré, sur de nombreux algorithmes, plus de fausses acceptations chez les
  femmes, les enfants et les personnes âgées, et des écarts selon l'origine.
- FaceNet a été entraîné sur des photos de célébrités (VGGFace2) et LFW montre aussi
  des personnalités. Je n'ai pas vérifié si des personnes figurent dans les deux.

## Usage responsable

- L'application compare deux photos fournies volontairement. Elle n'identifie personne.
- Elle donne une ressemblance probable, jamais une preuve d'identité.
- Ce prototype n'est pas prévu pour contrôler un accès réel.
- Ce dépôt ne contient aucune photo de LFW et aucun embedding.

## Sources

- G. B. Huang, M. Ramesh, T. Berg, E. Learned-Miller, *Labeled Faces in the Wild*,
  rapport technique 07-49, université du Massachusetts, 2007.
  [Site officiel](http://vis-www.cs.umass.edu/lfw/)
- Q. Cao et al., [*VGGFace2*](https://arxiv.org/abs/1710.08092), 2018.
- P. Grother, M. Ngan, K. Hanaoka,
  [*Face Recognition Vendor Test, Part 3: Demographic Effects*](https://doi.org/10.6028/NIST.IR.8280),
  NIST, 2019.
