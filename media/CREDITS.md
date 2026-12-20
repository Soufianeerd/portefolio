# Crédits photos

Photos de villes (`media/villes/`) : Unsplash (licence Unsplash, usage commercial libre, téléchargements déclarés via l'API).

| Fichier | Photographe |
|---|---|
| villes/paris | Luca Micheli |
| villes/metz | Timothée Gidenne |
| villes/nancy | Florian K. |
| villes/luxembourg | Cedric Letsch |
| villes/strasbourg | Vincent Nicolas |
| villes/lyon | Valentina Paurevic |
| villes/marseille | Elisa Schmidt |
| villes/lille | Martin Robac |
| villes/bordeaux | Wojciech Rzepka |
| villes/toulouse | Ilona Bellotto |
| villes/nantes | Steven Roussel |
| villes/nice | Constantin |
| villes/bruxelles | Stephanie LeBlanc |

Rendus de studio (`media/studio/`) : images générées sur mesure le 20/12/2026 avec Higgsfield (modèle nano_banana_3) sur le compte de Soufiane El Rhadi ; écran du smartphone détouré automatiquement. Aucune personne, marque ni logo représentés.

`services/maddak-site` et `services/maddak-menu` : captures du site et du menu QR du restaurant Maddak, prises le 20/12/2026.

Villes non présentes ici : photo de l'article Wikipédia de la ville (Wikimedia Commons, licence propre à chaque image), cherchée côté serveur par `netlify/edge-functions/geo.js` et servie par `/api/geo/photo`.

## Ajouter une ville
1. Déposer `media/villes/<slug>.webp` (1920×1080).
2. Ajouter une ligne dans `CITIES` (site-ui.js).
La ville affichée vient uniquement de la géolocalisation approximative du visiteur (aucune liste à choisir). Une ville absente d'ici reçoit la photo de son article Wikipédia ; à défaut, celle de la grande ville la plus proche (moins de 60 km).
