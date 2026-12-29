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

## 28 décembre 2026 — Réalisations à ouvrir et à essayer (local, pas en ligne)

- Cartes des réalisations : liens réels, démonstrations et pages de projet (`tools/contenu.py`, `tools/build.py`).
- `tools/demos.py` fabrique les démonstrations garage, chantier et cabinet : données fictives, noms neutres, aucun envoi réseau. MonService : `demos/monservice/index.html?m=bureau|sante|terrain`.
- Avant/après : Château de Saulxures, Manpower Luxembourg.
- Audit Osmose : version sans notes, sans chiffres et sans citer l'autre agence.
- La règle de sécurité (CSP) est maintenant dans chaque page, constante `CSP` de `tools/build.py`. Quand Business OS sera en ligne, y ajouter son adresse dans `connect-src`.
- Lavaut'Home : sans lien, à brancher par Soufiane (`tools/contenu.py`).
- Contrôles : `qa/recette.cjs` (15 largeurs), essais dans les démonstrations, formulaire simulé sur l'adresse officielle. Safari, Firefox et un vrai iPhone : non testés.

## 28 décembre 2026 (soir) — Services complets, frais, espace réparation (local, pas en ligne)

- Services ajoutés : audit et conformité, formation, conseil et accompagnement. Une animation par service : `tools/scenes.py`, `assets/css/scenes.css`, `assets/js/scenes.js`.
- Espace réparation avec Electronique Lab : généré seulement si `atelier.accord` vaut `true` dans `data/site.json` (accord de l'atelier et commission à obtenir). Aperçu : `ATELIER=1 python3 tools/build.py`.
- Suivi des clients envoyés : formulaire Netlify `reparation` avec numéro de dossier SR-AAMMJJ-XXXX, repris dans les liens (`utm_source=soufianeerd`, `utm_content`). Les clics simples seront comptés quand Business OS sera en ligne (`cta_click`, libellé `atelier-…`).
- Frais : page `nom-de-domaine-hebergement.html`, prix dans `data/site.json` (`frais`).
- Business OS n'accepte que `pageview` et `cta_click` : `form_start` et `form_step` sont à ajouter côté serveur.
- Cabinet MANSOURI : lien sur cabinet-avocathm.netlify.app tant que avocat-mansouri.com n'est pas relié.

## 28 décembre 2026, soir
- Réparation : appareils réels seulement (`tools/appareils.py`, sources et licences dans `data/photos.json`), diaporama avant/après (`assets/js/dia.js`), 6 familles et 5 à 6 pannes chacune, vrai retour. PS5 et Xbox ajoutées.
- Page réparation en ligne sur décision de Soufiane (29 décembre) ; accord écrit et commission de l’atelier encore à obtenir. Pour la retirer : `atelier.visible` à `false`, puis reconstruire.
- Accueil : formation mise en avant (IA, données, développement, projet, sécurité), offre complète au centre et plus grande.
- Domaine : prix dans `data/site.json` (`frais`), compris dans l'abonnement à 89 €.
- Recette : 33 pages, aucun débordement, 268 liens et images valides. Non testé : Safari, Firefox, iPhone réel.
- Page réparation alignée sur les six rubriques de l'atelier ; fin de parcours : rendez-vous, colis ou appel. Accueil 50 rue de Verdun, colis 7 rue des Lupins : à confirmer avec l'atelier.
- 29 décembre : une panne et une réparation nommées par appareil. Lavaut'Home : page projet, lien vers la refonte et vers le site actuel. Avant/après en place ; capture téléphone du site actuel facultative (`av-lava-av-t`).
- 29 décembre : demande en quatre questions. Question budget retirée ; formule et prix pour un site, audit offert pour le référencement, délai sinon.

## 29 décembre 2026 — Accueil raccourci et évaluation heuristique (local, pas en ligne)
- Accueil : 15 écrans → 5,6 (téléphone 16,7 → 7) ; formulaire à 13,6 → 4,3 écrans (téléphone 14,7 → 5,3). Quatre besoins dès l'arrivée (`FAM`, `hero()`, `reponses()` dans `tools/build.py`), métiers sur un seul écran (`metiers()`), showreel dans une fenêtre.
- Formulaire : quatre questions, cinq choix au plus. La famille de besoin est déjà remplie depuis l'accueil, les prix et les pages de service.
- Toutes les zones cliquables mesurées font au moins 44 px. Réalisations : 9 projets (6 sur téléphone), puis la suite à la demande.
- Débordement passager de la page réparation : dû à l'entrée animée des questions, corrigé (`.pan`).
- Mesures : 34 pages, 1440 × 900 et 390 × 844.
