# DESIGN — « Le bon d'intervention »

## Idée
La page d'accueil est un bon d'intervention d'artisan, en liasse carbonée. L'original (blanc) présente l'intervenant et ses conditions ; la copie (jaune) est le formulaire : on coche son besoin directement sur le bon, et le bon devient la demande.

## Couleurs (styles.css, :root)
- Canari `#f8d548` : fond de page. Copie jaune `#f2c623`.
- Blanc papier `#fffdf6` (original), rose `#f6c3cf` et bleu `#bcd7f0` (autres feuillets de la liasse).
- Bleu carbone `#1f3a9e` : écriture « remplie », cases cochées, chiffres.
- Rouge tampon `#a8140b` : tampons et numéros (contraste AA sur tous les fonds papier).
- Encre `#17140c` : texte et boutons.

## Typographie
- Archivo variable (largeur 75–100 %) : titres resserrés (`font-stretch: 85%`), texte courant à 100 %.
- Caveat : uniquement la signature.

## Composants
- `.sheet` : feuillet avec ombre et perforation pointillée.
- `.ledger` / `article.line` : une ligne par prestation (désignation à gauche, pièce jointe agrafée à droite).
- Pièces jointes `.l-att` : maquettes HTML animées, toujours marquées « exemple ».
- Boutons carrés, bordure encre 2 px ; « Cocher : … » pré-coche le besoin dans le bon.
- Tampons `.stamp` / `.tl-tag` : bordure rouge, légère rotation.

## Mouvement (motion.js)
- Arrivée : l'original monte, la copie glisse, signature tracée, tampon frappé.
- Cocher une case : pression du stylo. Démos : démarrent quand elles entrent à l'écran.
- Rien ne suit la souris. `prefers-reduced-motion` : tout est statique.

## Interdits (PRODUCT.md)
Pas de prix hors Tarifs/FAQ, pas de géolocalisation, pas d'anciens emplois, pas de projets clients, pas de photos de banque d'images hors maquette, pas de décor SVG géométrique.
