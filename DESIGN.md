# Direction : le studio à la lumière du jour

Référence unique pour ce site. Remplace les directions précédentes (rouge, verte, objets 3D colorés), toutes refusées.

## Ce qui a été comparé
| Site | Ce qui est retenu |
|---|---|
| Lavaut'Home | Photo plein cadre avec grand titre à gauche, vidéo « en une minute » très visible, prix clairs |
| Sweetoria | Sections en couleur pleine, produit photographié en grand |
| Cuisine Création Traiteur | Image forte d'abord, peu de texte |
| Cabinet HM | Titre à gauche, deux boutons, navigation simple |
| Apple iPhone | Fond blanc, rangée de grandes cartes à faire glisser, textes courts, boutons arrondis |
Aucun texte, image, logo, police ou code n'est repris de ces sites.

## Principe
Des images de studio réalistes : table claire, lumière de fenêtre, ombres vraies, vrais appareils. Les écrans montrent les captures réelles des projets.
Ce sont des images de synthèse calculées (Blender, sources dans `tools/studio/`), pas des photographies : ne jamais les présenter comme telles.

## Couleurs
| Jeton | Valeur | Rôle |
|---|---|---|
| fond | #FFFFFF | page |
| brume | #F2F5F9 | sections neutres |
| ciel | #DFE9F7 | en-têtes, demande |
| encre | #0F1A2E | texte |
| gris | #4A576D | texte secondaire |
| bleu | #1459E0 | action, offre conseillée |
Troisième couleur : iris `#5630c4`, iris foncé `#371f8c`, lilas `#eeeafc`. En aplat, pour la profondeur : accueil, carte Automatiser, offre recommandée, demande. Le bleu reste la couleur des actions.

Les autres couleurs viennent des projets. Pas d'orange de marque, pas de fond noir.

## Typographie
Hanken Grotesk, une seule famille. Titres 680, interlettrage -0,032 em. Texte 17 à 19 px.

## Espacement et formes
8, 13, 21, 34, 55, 89, 144. Images 28 px, champs 14 px, boutons en pilule.

## Principe d'accueil : simple, haut de gamme, technologique
Sept blocs, dans l'ordre d'une décision : promesse, services, showreel, projets, automatisation, prix, demande. Tout le reste est dans les pages.
Un seul appareil par image : ordinateur sur grand écran, téléphone sur petit écran.

## Règle des deux univers
Toujours montrer l'écran qui correspond au besoin du visiteur.
| Besoin | Ordinateur | Téléphone | Exemple restaurant |
|---|---|---|---|
| Attirer des clients | le site public | ce que voit le client final | site MADDAK, menu QR |
| Gérer mon activité | l'outil du patron | ce qu'utilise l'équipe sur place | gestion MADDAK OS, écran du serveur |
Ne jamais mélanger les deux dans une même image. Un logiciel non vendu porte un nom neutre, sans nom ni logo de prospect.

## Mouvement
Quatre temps forts, chacun montre le travail :
1. décor violet éclairé (`iris-*.avif`), en-tête posé dessus, showreel dans une fenêtre en relief qui se redresse au défilement (`fond-d.mp4`) ; sur téléphone, trois colonnes de vrais écrans mobiles, sans vidéo. Aucun bouton pause : le site suit le réglage « réduire les animations » de l'appareil ;
2. showreel qui s'agrandit jusqu'aux bords ;
3. deux univers : l'appareil reste, la couleur et l'écran changent ; un bouton passe du côté client au côté pro sans perdre sa place ;
4. papiers en désordre qui deviennent une suite rangée.
Un bouton met tout en pause. Tout est coupé si le visiteur réduit les animations. Rien ne suit la souris.

## Interdits
Objets 3D de dessin animé, animaux et décorations sans rapport avec les services, photos de banque d'images, photo de ville, numéro de téléphone, chiffres ou avis inventés.

## Offres
Site vitrine 369 €, une fois, sans abonnement. Site complet 549 €, puis 89 € par mois de suivi. Accueil : trois points par offre. Page Offres : détail complet et tableau comparatif.

## Écrans
Tout téléphone utilise `tools/studio/ecran.py` : barre d'état de 59 pt, contenu dessous, jamais sous l'encoche. Aucune coordonnée de client dans une capture. Bouton de lecture : 58 px, translucide, triangle centré à l'œil.
