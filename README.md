# Portfolio V5.1 — fonctionnel Netlify

## Formulaire de contact — vérification du 13 décembre 2026

Le formulaire statique `contact` est détecté sur le site Netlify existant (champ `form-name` injecté dans la page publiée). Par défaut, une soumission utilise Netlify Forms sur la même origine ; elle fonctionne aussi sans JavaScript et redirige alors vers `merci.html`. Le domaine `app.serguides.fr` ne résout pas actuellement : il n'est plus l'API présumée par défaut.

Une URL Business OS opérationnelle peut être configurée au build avec `BUSINESS_OS_URL` (ou les variables publiques existantes). Dans ce cas, le formulaire envoie une fois à `/api/public/leads` et affiche une erreur si la réception n'est pas confirmée ; il ne renvoie pas automatiquement la même demande à Netlify après une issue réseau ambiguë. Vérifier l'origine CORS et la politique CSP avant d'activer cette option. Aucune soumission réelle ni publication n'a été effectuée pendant cette vérification.

Modifications limitées :
- Maddak possède deux boutons : `Voir le site` et `Voir le menu QR`.
- Le formulaire est branché à Netlify Forms.
- Les visiteurs peuvent indiquer un téléphone et un créneau souhaité.
- Après envoi : redirection vers `merci.html`.

Pour recevoir chaque demande par email dans `soufiane.erd@gmail.com` :
1. après validation de la PR, déployer ce dossier sur le site Netlify existant ;
2. ouvrir le projet Netlify ;
3. aller dans **Forms** ;
4. vérifier que le formulaire `contact` est détecté ;
5. dans les notifications de formulaires, ajouter une notification email vers `soufiane.erd@gmail.com`.

Important :
- ce formulaire permet une **demande de rendez-vous**, pas encore une réservation automatique dans un agenda ;
- pour une réservation instantanée sans double-booking, il faudra brancher une page de réservation Google Calendar / Cal.com / Calendly.
