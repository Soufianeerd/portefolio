# Point d'étape : 26 décembre 2026
Branche locale `refonte/immersion-seo-20261227`, jamais poussée. Rien en production.

## Terminé et testé (Chrome, serveur local)
- 26 pages, 15 largeurs de 270 à 2560 px : aucun débordement. axe WCAG 2.2 AA : 0 violation. 178 liens et images : 0 cassé.
- Formulaire en 5 questions : succès, erreurs, panne et hors ligne, avec une API simulée.
- Fond vidéo de l’accueil (mouvement, pause, reprise), showreel complet avec son (65 s), deux univers et séquence au défilement, filtre des réalisations, prix, menu.
- Lighthouse mobile local : 100 partout sur l’accueil avec le décor violet (LCP 1,1 s).
## Non vérifié
Safari, Firefox, vrais téléphones, envoi réel vers le CRM, en-têtes et redirections Netlify.
## Avant la mise en ligne
## À remplacer
Écran téléphone du logiciel garage : recomposé d'après la vidéo, source introuvable sur GitHub et dans les dossiers ouverts.
## Reprise
`python3 tools/build.py` puis `python3 -m http.server 8095`. Images : `tools/studio/*.py` (Blender, `pip install bpy`), puis `tools/images.py <dossier>`.

## 27 décembre 2026
Écrans de téléphone refaits (barre d'état), film remonté, trois pages locales (Metz, Nancy, Luxembourg), données structurées d'offres, adresse `app.serguides.fr` retirée : sans `BUSINESS_OS_URL`, le formulaire passe par Netlify Forms et la mesure d'audience est inactive. Quand Business OS aura son adresse : la renseigner dans Netlify et l'ajouter à `connect-src`.
