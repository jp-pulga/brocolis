# <img src="brocolator.svg" width="28" alt=""> Brocolator

[English](README.md) · [简体中文](README.zh.md) · [हिन्दी](README.hi.md) · [Español](README.es.md) · [العربية](README.ar.md) · [বাংলা](README.bn.md) · [Português](README.pt.md) · [Bahasa Indonesia](README.id.md) · [اردو](README.ur.md)

Dans ce jeu d’arène, Brocolator, un brocoli guerrier, défend le potager contre des vagues de nuisibles. Les armes tirent automatiquement. Déplacez-vous, ramassez des graines (expérience et monnaie) et améliorez votre héros entre les vagues.

## Comment jouer

Ouvrez le `index.html` dans le navigateur. Vous n'avez pas besoin d'installer quoi que ce soit.

La langue par défaut est l'anglais. Choisissez une des dix langues du menu de départ. La préférence est sauvegardée en `brocolator-idioma`. Sélectionnez le héros, puis le lieu de déploiement. **Aléatoire** Il faut éviter de répéter le scénario précédent. Vous pouvez aussi choisir Horta, Clareira, Glace, Autumn ou Forêt lunaire. Le choix est valable pour le match et ses répétitions. En rouvrant le choix de lieu, le schéma est de nouveau aléatoire.

- **Déplacement :** WASD ou flèches · **Pause:** Esc · **Son:** M (allumage et déconnexion)
- **Le volume:** La musique et les effets ont des volumes séparés, sur l'écran de pause et sur le bouton **Son** de l'écran d'accueil (sauvés dans le navigateur)
- **Sur le téléphone portable ou la tablette:** Tirez le doigt dans la plage; là où le doigt est incliné, il tourne le centre de la tache. Il fonctionne debout et allongé. Les boutons du coin supérieur allument le son et se pauses.
- 15 vagues. La dernière a **Reine des chenilles**Si le temps passe et elle vit, elle devient furieuse.
- Une fois gagné, on peut arrêter **Suivre le mode infini**, et chaque victoire libère le prochain niveau de **Danger**.
- À la fin de chaque vague, tout ce qui reste sur le sol (semences et tomates) vole jusqu'à la Brocolator.
- Entre les vagues: choisissez une amélioration par niveau gagné et achetez des armes et des objets en **Fête de l'Horte**.

## Les ondes

La campagne a 15 vagues. Chaque espèce gagne vie et dégâts par vague selon le tableau `PRAGAS` en `src/jogo.js`. La Foire montre la prochaine vague. Le jeu sort les rencontres au début du match et maintient le résultat en échangeant des offres.

| Danger | La vie et les dommages supplémentaires | Nouvelles accumulées à partir de ce niveau |
| --- | --- | --- |
| 0 | 0% | La poule, la larve, la laine, le biche, la guêpe et une reine dans la vague 15 |
| 1 | 0% | - Jeanne infirmière à la 7e et Cassius à la 12e. |
| 2 | 0% | Elite ou horde dans la vague 9 |
| 3 | 12% | La papillon à dix |
| 4 | 26% | La petite Joanne sur trois, le casse-tête sur cinq et la mariposa sur sept. Rencontre sur les ondes 7, 10 et 13 |
| 5 | 40% | Deux reines dans la vague 15 |

La Joanne guérit une plaie commune blessée à la fois. Casulo lâche deux poignets à sa mort, respectant la limite globale. La Mariposa accélère les ravageurs communs proches de 30%. Les aurores superposées ne se déplace pas.

- **Horde** trois attaques de puces en ordre de sortie, sans répétition. Le Cercle laisse une large sortie, la Cignole laisse deux sorties opposées et trois fronts laisse trois sorties.
- **Élite** La deuxième phase commence avec 60% de vie ou après 25 secondes de combat, le premier venu. La Lesme géante échange des invocations de lesmes contre des puits de gosme, le Besoin blindé tire deux coupes et le Grille sautant chaîne deux sauts. Survivre suffit à avancer. Abattre l'élite garantit un élément légendaire sans pénalités à la fin de la vague.
- **Récolte** Des améliorations de niveau et le sac d'étouffement augmentent cet attribut. Chaque point donne une graine et une XP à la fin de la vague. Après le paiement, la récolte augmente de 5%, rondez les gains en haut pendant la campagne.
- **Mode infini** la durée de vie des ravageurs communs augmente de 18% par vague. La reine revient à chaque cinq vagues avec 1,560 vies de base par retour. Les hordes et les élites restent restreintes au danger 2 ou supérieur. La récolte continue de payer sans croissance automatique.

## Fête de l'Horte

Entre les vagues Brocolator Il sort de l'arène et se dirige vers la foire, un écran propre: les quatre offres (trois pour le Mascate) en haut, ses objets et armes en carrés en bas, les attributs et les ensembles dans une colonne à droite et, dans le coin, le bouton pour aller à la prochaine vague. Toucher une arme ouvre son **Fusionner** e **Vendre**Toucher un objet montre ce qu'il fait.

- **Le fermeture:** L'offre bloquée ne sort pas quand vous changez les articles et revenez le jour suivant.
- **Le groupe de travail:** Deux armes égales du même niveau ont vu une, un niveau plus haut (jusqu'à IV), et libèrent un espace. Avec les espaces remplis, acheter une arme égale à celle que vous avez assemblé à l'heure.
- **Vente:** Il rend 35% du prix de base de l'arme. Le Mascate récupère ce qu'il a payé pour les armes achetées. On ne peut pas vendre la dernière.
- **Rarité** (Common, Incommon, Rare, Legendary): s'applique aux articles, aux améliorations de niveau et au niveau des armes proposées (I à IV). Les chances de mieux sortir grandissent avec la vague et avec la chance (`chancesRaridade`). La rareté multiplie l'effet et le prix des objets d'attribut.
- En augmentant le niveau, vous pouvez **échanger des options** en payant des semences.

## Le contenu

- **Armes (jusqu’à 6)** Le tireur de pois, Lance de carotte, Pépé chaud (perforation), Fabricant de popcorn (éventail), La respiration de l'ail (aura), La citrouille explosive (zone). Frappent en arc frontal avec la moitié du bonus de portée — Houe, La scie de la moisson (arc large), Club de raisin (recul).
- **Nuisibles** Le phénomène, La chenille, Les éclats (tank), Les chameaux (tir à distance), Les guêpes (charge), Reine des chenilles.
- **Objets de statistiques** 14 (toutes raretés) — La boîte à arroser, Réglages solaires, - Le scarecrow, Les vers de vampire, Boîte à outils…
- **Les structures:** 7 éléments qui sont montés dans l'arène au début de chaque vague et travaillent seuls (tableau ci-dessous).
- **Les articles uniques:** 10 personnes, chacune avec sa propre règle et une seule par match.

| Article unique | Rarité | Règlement |
| --- | --- | --- |
| Plante de tomates | Peu commun | Les tomates tombent 3 fois plus et guérissent deux fois plus |
| Cléber à quatre feuilles | Peu commun | +5 Relèvement; le premier échange de chaque foire est gratuit |
| Le levain | Peu commun | Explosions plus importantes de 35% |
| Les compostes | Peu commun | À la fin de la vague, rend 10% des graines stockées (jusqu'à 15) |
| La barbe épaisse | Rare | Ignore le premier coup de chaque vague |
| Coupon de marché | Rare | Tout au salon coûte 12% moins |
| Une couronne d'épines | Rare | Les plaies qui se heurtent entraînent 10 dommages (augmentent de dommages en %) |
| L'aiguille de cactus | Rare | Tout missile perçoit +1 plague |
| Sauce chaude | Légendaire | Les critiques causent ×3 au lieu de ×2 |
| Ferme de vers | Légendaire | +3% Destruction à chaque vague battue |

## Les structures

Chaque structure achetée tourne une pièce dans l'arène, montée autour du centre au début de chaque vague; on peut avoir plusieurs de la même. Ils sortent dans n'importe quelle rareté, qui multiplie le dommage (ou le remède, ou le rythme) et le prix. Le mal grandit avec l'attribut **% de génie** (Casse aux outils, Almanaque de la Horte, amélioration de niveau, classe Inventor) et non avec Dano %; structure ne donne pas critique ni ne vole de vie. L'aiguille de Cacto et Fermento sont bonnes pour leurs tirs et leurs explosions.

| La structure | Ce que vous faites (common) |
| --- | --- |
| Tourelle à tournesol | Jetez des graines à la peste la plus proche: 4 dégâts |
| Tourelle à poivre | Sponge de poivre qui traverse 3 ravageurs: 5 dégâts |
| Le mortier de citrouille | Lancer des plombs qui explosent: 10 dégâts en zone |
| La pomme de terre enterrée | Enterrer une mine près de Brocolator à chaque 7 s (jusqu'à 5): 14 dommages en surface |
| Abélie de garde | Vol après les ravageurs et ferroye: 4 dégâts |
| Plantes de menthe | Une cure de vie pour toutes les 3 secondes de ceux qui sont près de vous |
| Le patch de tomate | Il fait pousser un petit poulet toutes les 16 secondes |

## Les progrès

Le progrès est dans le navigateur (`localStorage`- La clé `brocolator-progresso`): les réalisations, les records par classe, le danger libéré et la dernière classe choisie. Le écran **Succès** Il montre tout et il a le bouton pour l'effacer. Les récompenses sont sur la table `CONQUISTAS`.

| Conquête | Comment | Le libérateur |
| --- | --- | --- |
| Des mains sans couverture | Une vague de portée 10. | Weeder |
| Le jardin sauvé | Détruis la reine des chenilles. | Vendeur |
| Le grand jeu | Vaincre une élite. | Club de raisin + Le tireur |
| Exterminateur | Détruire 500 ravageurs à travers les courses. | La scie de la moisson + Compositeur |
| Oue de nid | Économisez 150 graines. | Les compostes + Les pièces de rechange |
| Un arsenal complet | Équiper 6 armes à la fois. | L'aiguille de cactus + Éleveur de chili |
| Un ensemble de matches | Équiper 4 armes de même classe. | Le levain + Brancheur |
| Pratiquant des risques | Vous gagnez sur Danger 1 ou plus. | Sauce chaude + Les cactus |
| Peau épaisse | Vous gagnez sur Danger 3 ou plus. | Une couronne d'épines |
| Pas de temps de coucher | Rattez l'onde 20 en mode sans fin. | Ferme de vers |
| Le graft | Fusez deux armes. | Le greffeur |
| Résistance | Vague de portée 5. | Le coureur |
| Pollen | Rendez-vous à l'onde 8 en tant qu'inventeur. | Pollinisateur |
| Une seule culture | Tu gagnes en tant que semeur. | Monoculturiste |
| - Je suis là. | Tu gagnes en tant que Gardien. | - Le scarecrow |
| Les espèces | Gagner en tant qu'inventeur. | Apiculteur |
| Les bonnes affaires | Vous gagnez en tant que vendeur. | Vendeur |
| Fronte froide | Tu as gagné à Frost. | Gardien de rosée |
| Une tempête de tonnerre | Tu as gagné le dégagement. | La tige de l'éclair |
| Une pleine lune | Tu gagnes dans la Lunelit Grove. | Ouvres de nuit |

## Classes

Choisissez l'une des 24 classes avant de jouer. La classe reste fixe jusqu'à la fin du match, même en mode infini. Les filtres séparent l'attaque, la survie, l'économie et l'engrenage. Les nouveaux profils commencent par le jardinier, le moissonneur, le semeur, le gardien, le pêcheur et l'inventeur. Sélectionnez une serrure pour voir le défi. Les classes déjà sélectionnées ou enregistrées dans les enregistrements de la version précédente sont toujours disponibles. Si l'ancien progrès a plusieurs classes, la première est valable et libérée. Les anciens enregistrements sont toujours visibles. Sans choix, le jeu commence avec le jardinier.

| Classe | Les compétences | La limite | Une arme de départ |
| --- | --- | --- | --- |
| Jardinier | Guérir 2 HP par 20 graines collectées | - 10% de dommages | Le tireur de pois |
| Récolteur | Chaque cinquième coup est critique. | -4 HP max | La scie de la moisson |
| Séminaire | Chaque quatrième coup de feu tire deux fois | -40 rangée | Fabricant de popcorn |
| Gardien | Un blocage tous les 12 secondes | -15% de vitesse | La respiration de l'ail |
| Rassembleur | Ramasser à distance et gagner 1 HP max par 40 graines collectées | -15% de vitesse d'attaque | Magne de semence |
| Éleveur de chili | Des coups critiques provoquent des ravageurs proches. | -3 HP max | Pépé chaud |
| Le tireur | Radius d'explosion de 35% plus grand | - 20% de vitesse d'attaque | La citrouille explosive |
| Inventeur | Commencez par un tournesol et gagnez 5 ingénieurs par structure | -25% de dégâts d'armes | Coils en cuivre |
| Weeder | Guérir 1 HP en frappant 3 ravageurs en une seule frappe | Seulement des armes de Melee | Houe |
| Vendeur | Le premier achat dans chaque magasin est à moitié prix | - 15% de dommages | Le tireur de pois |
| Le greffeur | La fusion des armes accorde des dommages permanents de +3% | Seulement 4 emplacements d'armes | Lance de carotte |
| Monoculturiste | L'arme initiale monte au niveau des ondes 4, 8 et 12. +120% de vitesse d'attaque | Seulement l'arme de départ | Club de raisin |
| Brancheur | Jusqu'à neuf armes. Commence par deux | -4% de dégâts par arme équipée | Le tireur de pois |
| Pollinisateur | Les coups marquent une plaie à proximité pour prendre la moitié des dégâts | - 20% de dommages directs | Boomerang de la banane |
| - Le scarecrow | Restez immobile pendant 1s pour obtenir 6 armure et un rayon d' aura double | - 25% de dommages pendant le déplacement | La respiration de l'ail |
| Le coureur | Faites une explosion circulaire toutes les 5 secondes de course | Arrêt de charge de réinitialisation | Lance de carotte |
| Apiculteur | Chaque structure engendre une abeille qui chasse les ravageurs. | Seulement 3 emplacements d'armes | Colombe |
| Compositeur | Obtenez 3 graines supplémentaires pour 10 ravageurs empoisonnés | Les articles coûtent 15% de plus | Champignons toxiques |
| Les pièces de rechange | +5% de dommages pour 20 graines sauvées, jusqu'à +50% | - 20% de dommages à la base | Fabricant de popcorn |
| Gardien de rosée | Fermez les parasites à proximité lorsqu'ils sont blessés, une fois tous les 5 ans | - 20% de vitesse d'attaque | La menthe de froid |
| Les cactus | Retourne 3 fois l'armure en cas de dommages de zone à la prise. Commence par 4 de l'armure | Aucune régénération passive | Les épines de cactus |
| Vendeur | Première échange d'offres gratuites. Revendue au prix de l'achat | Seulement 3 offres à la fois | Boomerang de la banane |
| La tige de l'éclair | Les sauts de la foudre à un ravageur supplémentaire par structure, jusqu'à 4 supplémentaires | -35% de dommages non électriques | Coils en cuivre |
| Ouvres de nuit | En dessous de la moitié de HP, double vitesse d'attaque et gain de 8% de vie volée | Résistance à la guérison à 60% de HP max | La scie de la moisson |

L'Imagine des Graines est une variante du Jeteur de Noix et peut être combinée avec lui. Le bonus de collecte appartient à Catador et reste actif si l'aimant est vendu. La Foice et la Porrete peuvent être des armes initiales avant que leurs conquêtes libèrent l'achat au salon.

## Armes et ensembles

Il y a 36 armes et sept ensembles. La plupart des classes ont six espaces. Quand il y a une arme équipée qui est éligible à la fusion, chaque tirage d'arme a 30% de chances de prioriser une copie du même niveau. Chaque arme compte pour tous les ensembles indiqués au salon. Les bonus commencent par deux armes et cessent de croître à six. Augmenter le niveau d'une arme améliore son dommage sans augmenter la quantité de pièces de l'ensemble.

| Un ensemble | Les armes | Bonuses avec 2 / 3 / 4 / 5 / 6 |
| --- | --- | --- |
| Ingénierie | Colombe, Coils en cuivre, Les vers mécaniques, Plante carnivore, Potato explosif | +10 / 20 / 30 / 40 / 50 % de génie |
| Céréales | Olivier à la poudre, Machine à sous de lentille, Cannon de pastèque, C'est une fleur de soleil, Le Clou d'Or, Fleur orbitale, La scie de la moisson, Le tireur de pois, Fabricant de popcorn | +6 / 12 / 18 / 24 / 30 Vite de l'attaque % |
| Root | Faix en bois, Marteau à coco, Des gants à épines, Oignon toxique, Les épines de cactus, Houe, Lance de carotte, La respiration de l'ail | +1 / 2 / 3 / 4 / 5 Le cuirassé |
| Les épices | Champignons toxiques, La menthe de froid, Le poivre fantôme, Citron électrique, Oignon toxique, L'ail de vampire, Pépé chaud, La respiration de l'ail | +5 / 10 / 15 / 20 / 25 % des dommages |
| La perçage | Forque de jardin, Boomerang de la banane, Arche à asperges, Les vers mécaniques, Lance de carotte, Pépé chaud | +20 / 40 / 60 / 80 / 100 Réserve |
| Une explosion | Marteau à coco, Cannon de pastèque, Laisser-déposer de tomates, Potato explosif, Club de raisin, Fabricant de popcorn, La citrouille explosive | +4 / 8 / 12 / 16 / 20 % de risque critique |
| L'épée | Faix en bois, Forque de jardin, Le fouet de vigne, Les ciseaux à taille, Plante carnivore, Fleur orbitale, Houe, La scie de la moisson, Club de raisin | +1 / 2 / 3 / 4 / 5 Le taux de vol de la vie |

## Débug

Ouvrir avec `?debug` dans l'URL (ex.: `index.html?debug`). Sans le paramètre, rien de tout cela n'existe.

- **F3** montre ou cache le tableau de statut: FPS et temps de tableau, départ, spawn (horde/élite, prochain groupe, ravageurs vivants et limite), entités, charge d'armes, joueur et pouvoirs de classe, et les derniers événements.
- **F4** connecte les couches dans le monde: boîtes d'accueil, portée des armes, auras, vie et nom des ravageurs et des spawns agencés (chacun a une boîte dans le panneau).
- **P** Il gelera la logique, **N** Il fait avancer un tableau et **V** Il change de vitesse entre 1x, 2x et 0,5x.

Les choix sont enregistrés dans le navigateur (clé `brocolator-debug`). Le code est en `src/debug.js`.

## Codes

Canvas 2D, sans dépendances ni constructions:

- `src/idioma.js` préférence de langue, texte HTML fixe et fonction `trad` utilisée pour le jeu.
- `src/jogo.js` - Les règles, les ondes, le magasin et le dessin. Le monde est dessiné sur un petit écran (1 pixel = 1 pixel de sprite) et élargi par un facteur entier pour rendre les pixels plus nets.
- `src/arte.js` sprites en pixel art (grades de lettres + palette Sweetie 16) et le sol de la ferme.
- `src/som.js` effets et musique synthétisés avec Web Audio (clique) **M** l'allumage ou l'arrêt de l'allumage). Il s'agit de cinq bandes (tableau) `FAIXAS`) tirées au sort sans répétition, une par vague, plus celle de la Reine; au salon la musique reste étouffée.

Les polices pixélées (Press Start 2P et VT323) proviennent de Google Fonts; sans Internet, elles tombent dans une source à un seul espace. Pour régler le balancement, voir les tableaux `ARMAS`, `ITENS` (avec les structures), `PRAGAS`, `CLASSES`, `CLASSES_ARMA`, `PERIGOS`, `CONQUISTAS`, les multiplicateurs de rareté (`MULT_*`) et les fonctions `escalaVida`, `escalaDano`, `chancesRaridade` e `atualizarSpawn`.
