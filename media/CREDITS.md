# Crédits photos

Photos de villes (`media/villes/`) et de services (`media/services/`) : Unsplash (licence Unsplash, usage commercial libre, téléchargements déclarés via l'API).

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
| services/audit | FlyD |
| services/web | The Connected Narrative |
| services/logiciel | Ilya Pavlov |
| services/automatisation | Luke Chesser |
| services/materiel | Alexandre Debiève |
| services/formation | sunrise University |
| services/accompagnement | Dylan Gillis |

Captures `media/projets/` : pages d'accueil des sites réalisés, prises le 20/12/2026.

## Ajouter une ville
1. Déposer `media/villes/<slug>.webp` (1920×1080).
2. Ajouter une ligne dans `CITIES` (site-ui.js) et une option dans le sélecteur de ville (index.html).
Une ville sans photo affiche quand même son nom, la date, l'heure et la météo ; la photo de la grande ville la plus proche (moins de 80 km) est utilisée si elle existe.
