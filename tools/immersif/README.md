# Patron « site immersif métier »

Un fichier JSON par commerce → une page dans `demos/<slug>/`. Générer : `python3 tools/immersif.py`.

## Ce que fait la page
1. **Traversée** : 4 scènes photo plein écran. Au défilement, on avance dans la scène (zoom vers `point`), la suivante se dévoile. Façade → comptoir → atelier → produit phare.
2. Produits, savoir-faire, infos pratiques (horaires étiquetés fictifs).
3. **Carte de fidélité** : maquette de carte Wallet, boutons Apple/Google désactivés (« démo »).
4. **Contact une question à la fois** (3 questions à choix, clavier OK). Rien n'est envoyé : la CSP interdit tout envoi (`connect-src 'none'`, `form-action 'none'`).

## Règles tenues
- Aucune dépendance : CSS + 60 lignes de JS (`demos/_immersif/`). `tot.js` (2 lignes, en tête) pose le mode immersif avant le premier affichage pour éviter un saut de mise en page.
- « Réduire les animations » ou JS désactivé : scènes empilées, légendes visibles, tout lisible.
- Commerce fictif étiqueté (barre du haut + pied), `noindex`, photos Unsplash (licence libre).
- Formulation de proximité autorisée uniquement : « la carte peut réapparaître sur l'écran verrouillé près de la boutique, si le client l'a autorisé ». Pas de « notification à chaque passage », pas de rayon garanti, pas de chiffre inventé.

## Nouveau métier
Copier un JSON, changer textes, couleurs (`theme`), `display` (`serif` ou `sans`), déposer `1..4.webp` (1600×1000) et `1..4-m.webp` (800×500) dans `demos/<slug>/img/`, relancer le script. Vérifier le contraste des couleurs (texte ≥ 4,5:1).

## Mesures (local, Chrome, 01/01/2027)
| Page | Largeur | LCP | CLS | Poids transféré |
|---|---|---|---|---|
| boulangerie | 375 | 96 ms | 0,023 | 233 Ko |
| boulangerie | 1440 | 88 ms | 0,002 | 542 Ko |
| barbier | 375 | 84 ms | 0,021 | 200 Ko |
| barbier | 1440 | 84 ms | 0,002 | 539 Ko |

Mesures en local (pas de réseau réel) : à refaire sur l'URL déployée.
Contrastes vérifiés : boulangerie texte 14,8:1, secondaire 6,3:1, bouton 5,6:1 ; barbier texte 16,1:1, secondaire 8,6:1, bouton 7,6:1.
