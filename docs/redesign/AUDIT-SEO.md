# Audit SEO du site en ligne (soufianeerd.netlify.app)
Relevé le 26 décembre 2026 sur la page d'accueil. Une seule page inspectée : le site public n'en a pas d'autre qui présente un service.

| Priorité | Constat | Preuve | Correction dans la refonte | Vérifier |
|---|---|---|---|---|
| 1 | Tous les services sur une seule page | 42 titres et environ 2 000 mots sur l'accueil, aucun lien interne vers une page de service | 8 pages d'expertise, plus solutions, offres, audit, réalisations | sitemap.xml, Search Console |
| 2 | Le titre principal ne parle que du RGPD | H1 « Votre site est-il sécurisé et conforme au RGPD ? » alors que l'offre couvre sites, logiciels et automatisation | H1 centré sur le bénéfice, un sujet par page | code source |
| 3 | Titre de page trop long | 76 caractères, risque de coupure dans Google | 60 caractères environ, uniques | code source |
| 4 | Numéro en clair | `tel:` présent sur la page | retiré du site et de la vidéo ; reste seulement dans les mentions légales | recherche dans le code |
Déjà corrects en ligne : canonique, robots, description, données structurées, robots.txt et sitemap (200), texte alternatif des images.
Non mesuré : positions, trafic, indexation, liens entrants (accès Search Console nécessaire).
