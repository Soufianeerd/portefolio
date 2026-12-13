"""Génère les pages statiques du site NAFIS (en-tête, pied de page et script d'amorçage communs).

Usage : python3 tools/pages.py   (depuis la racine du dépôt)
Les pages produites sont versionnées ; ce script garantit leur cohérence.
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://soufianeerd.netlify.app"

NAV = [
    ("index.html", "Accueil"),
    ("prestations.html", "Prestations"),
    ("realisations.html", "Réalisations"),
    ("agence.html", "Agence"),
    ("devis.html", "Devis"),
    ("contact.html", "Contact"),
]

# Avant le premier rendu : thème choisi, mouvement, palette du mois ou d'un événement commercial.
BOOT = """<script>
(function(){var d=document.documentElement;d.classList.add("js");var s=function(k){try{return localStorage.getItem(k)}catch(e){return null}};
d.dataset.theme=s("nafis-theme")||"light";if(s("nafis-motion")==="off")d.dataset.motion="off";
var M=[["#31577F","#9DBDD7","#EBF3FA"],["#62538B","#B5AAD3","#F1EEF8"],["#406D60","#ABCABC","#EDF4EF"],["#415FA5","#A4B5DB","#EEF2FA"],["#237384","#A4D3D7","#EBF6F7"],["#956820","#DFC18B","#FAF1DF"],["#155E9B","#80BBDD","#EAF5FB"],["#985632","#DBAE8D","#F9EEE3"],["#334A78","#A1B3D2","#EDF1F8"],["#995020","#D9A478","#F7EBDD"],["#393E50","#A0A9BF","#EFF1F5"],["#254F70","#A9CEE3","#EFF7FC"]];
var n=new Date(),m=n.getMonth(),day=n.getDate(),p=M[m],ev=null;
var bf=function(y){var d1=new Date(y,10,1),f=(5-d1.getDay()+7)%7+1;return f+21};var b=bf(n.getFullYear());
if(m===10&&day===b)ev=["#101010","#F4D63D","#FFFFFF","black-friday"];
else if(m===10&&day===b+3||m===11&&b+3>30&&day===b+3-30)ev=["#111820","#486EF1","#E9EEFF","cyber-monday"];
else if(m===11&&day===31||m===0&&day<=2)ev=["#171D26","#C3CAD4","#F7F8FA","nouvel-an"];
else if(m===8&&day<=14)ev=["#182D53","#6386C9","#F2F5FB","rentree"];
if(ev){p=ev;d.dataset.event=ev[3]}d.dataset.month=String(m+1).padStart(2,"0");
d.style.setProperty("--accent",p[0]);d.style.setProperty("--accent-2",p[1]);d.style.setProperty("--accent-surface",p[2]);})();
</script>"""


def page(path, title, description, body, current):
    nav = "\n".join(
        f'        <a href="{href}"{" aria-current=\"page\"" if href == current else ""}>{label}</a>'
        for href, label in NAV
    )
    canonical = SITE + "/" + ("" if path == "index.html" else path)
    html = f"""<!doctype html>
<html lang="fr" data-theme="light">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{title}</title>
  <meta name="description" content="{description}">
  <link rel="canonical" href="{canonical}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="{title}">
  <meta property="og:description" content="{description}">
  <meta property="og:url" content="{canonical}">
  <meta property="og:image" content="{SITE}/showreel-poster.webp">
  <meta name="theme-color" content="#F8F7F4">
  <link rel="preload" href="assets/fonts/instrument-serif-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="assets/fonts/instrument-sans-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="icon" href="logo-sr.png">
  {BOOT}
  <link rel="stylesheet" href="assets/nafis.css">
  <script src="config.js"></script>
  <script src="assets/nafis.js" defer></script>
  <script src="business-os.js" defer></script>
</head>
<body>
  <a class="skip" href="#contenu">Aller au contenu</a>
  <header class="site-header">
    <div class="wrap">
      <a class="brand" href="index.html" aria-label="NAFIS, accueil"><b>NAFIS</b><small>Simplicity &amp; Excellence</small></a>
      <button class="icon-btn menu-btn" type="button" aria-controls="nav" aria-expanded="false" aria-label="Menu">
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 5h14M2 9h14M2 13h14" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg>
      </button>
      <nav id="nav" class="nav" aria-label="Navigation principale">
{nav}
      </nav>
    </div>
  </header>
  <main id="contenu">
{body}
  </main>
  <footer class="site-footer">
    <div class="wrap">
      <div class="cols">
        <div>
          <p class="h2" style="margin:0 0 16px">Parlons de ce qui vous fait perdre du temps.</p>
          <p class="muted">Metz · Nancy · Luxembourg — interventions à distance partout en France et au Luxembourg.</p>
        </div>
        <div><h2>Agence</h2><ul><li><a href="prestations.html">Prestations</a></li><li><a href="realisations.html">Réalisations</a></li><li><a href="agence.html">L'agence</a></li><li><a href="devis.html">Simulateur de devis</a></li></ul></div>
        <div><h2>Contact</h2><ul><li><a href="mailto:soufiane.erd@gmail.com">soufiane.erd@gmail.com</a></li><li><a href="tel:+33766168039">07 66 16 80 39</a></li><li><a href="contact.html">Formulaire</a></li></ul></div>
        <div><h2>Informations</h2><ul><li><a href="mentions-legales.html">Mentions légales</a></li><li><a href="confidentialite.html">Confidentialité</a></li><li><a href="cookies.html">Cookies</a></li><li><a href="cgv-cgu.html">CGV / CGU</a></li></ul></div>
      </div>
      <div class="legal-line">
        <span>© <span data-year>2026</span> NAFIS — Soufiane El Rhadi, entrepreneur individuel</span>
        <span class="prefs">
          <label class="sr-only" for="pref-theme">Thème</label>
          <select id="pref-theme" style="min-height:36px;width:auto;padding:4px 8px"><option value="light">Clair</option><option value="dark">Sombre</option><option value="system">Système</option></select>
          <button id="pref-motion" class="chip" type="button" aria-pressed="false">Réduire les animations</button>
        </span>
      </div>
    </div>
  </footer>
</body>
</html>
"""
    (ROOT / path).write_text(html, encoding="utf-8")


PLANE = '<svg class="plane" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8.5 14 2l-3.5 12-3-4.5L2 8.5Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>'


def cta(href, label, alt, ghost=False):
    return f'<a class="btn{" ghost" if ghost else ""}" href="{href}"><span class="swap"><span>{label}</span><span aria-hidden="true">{alt}</span></span>{PLANE if not ghost else ""}</a>'


EXPERTISES = [
    ("Sites & parcours clients", "Des sites qui présentent clairement votre métier et transforment une visite en demande : devis, réservation, prise de contact."),
    ("Outils métier & CRM", "Clients, dossiers, devis, planning : un outil construit autour de votre façon de travailler, développé par étapes."),
    ("Automatisation & IA", "Relances, devis, prises de rendez-vous, comptes rendus : les tâches répétitives confiées à des automatisations contrôlées."),
    ("Sécurité, conformité & suivi", "Audit, mise en conformité RGPD, sauvegardes et surveillance mensuelle de votre site."),
]

WORK = [
    # (type, secteur, nom, description, statut, libellé statut, lien)
    ("site", "Restaurant", "Tanti Gusti II", "Site, carte et commande, avec outils de gestion côté établissement.", "live", "En ligne", "https://tantigusti2.fr/"),
    ("site", "Restaurant", "Maddak", "Site public et menu QR multilingue, évolution vers des interfaces restaurant.", "live", "En ligne", "https://restaurantmaddak.netlify.app/"),
    ("site", "Lieu événementiel", "Château de Saulxures", "Refonte premium multipage : mariages, événements privés, entreprises, galerie.", "live", "En ligne", "https://chateau-de-saulxures.netlify.app/"),
    ("site", "Événementiel", "Tom Sax", "Site d'artiste : prestations, univers visuel, répertoire et contact.", "live", "En ligne", "https://tomsax.netlify.app/"),
    ("site", "Santé", "Cabinet Dr El Omri", "Présentation du cabinet et parcours distincts selon le besoin du patient.", "live", "En ligne", "https://drelomri.netlify.app/"),
    ("site", "Automobile", "Garage 2A", "Présence locale, services et demandes de devis.", "live", "En ligne", "https://garage2a.netlify.app/"),
    ("site", "Automobile", "SFPAuto", "Parcours de devis : recherche, vente, convoyage et pièces avec estimation.", "live", "En ligne", "https://sfpauto.netlify.app/"),
    ("outil", "Logiciel métier", "Gesall Workshop", "Découverte produit : modules, vidéos, diagnostic et démonstration.", "live", "En ligne", "https://gesallworkshop.netlify.app/"),
    ("outil", "BTP", "C&C OS", "Démonstrateur : acquisition, chantiers, partenaires, budget et portail client.", "proto", "Prototype", "https://ccmvpos.netlify.app/"),
    ("outil", "RH", "Manpower", "Portails candidat et entreprise réunis dans un même écosystème.", "proto", "Prototype", "https://protypewebsitemanpower.netlify.app/"),
    ("outil", "Santé", "Osmose", "Maquette : parcours patient et espace métier pour les praticiens.", "proto", "Maquette", "https://maquetteosmose.netlify.app/"),
    ("outil", "Multi-métiers", "MonService", "Logiciel de gestion adaptable : trois espaces métier sur données fictives.", "dev", "En développement", "demos/monservice/index.html"),
    ("outil", "Événementiel", "MyEvent's", "Invitations et gestion d'événements sur données fictives.", "dev", "En développement", "demos/myevents/index.html"),
    ("outil", "Paie Luxembourg", "iApsal", "Moteur de calcul de paie : brut/net, cotisations, fiscalité, documents.", "live", "Démonstration", "https://soufianeerd.github.io/iApsalFlutter/"),
]


def work_list(items, filters=True):
    rows = "\n".join(
        f'''        <li data-kind="{k}"><span class="sector">{sec}</span><h3 class="h3">{name}</h3><p>{desc}</p>
          <span><span class="status" data-s="{s}">{sl}</span> · <a class="open" href="{href}"{' target="_blank" rel="noopener"' if href.startswith("http") else ""}>Ouvrir<span class="sr-only"> {name}</span> ↗</a></span></li>'''
        for k, sec, name, desc, s, sl, href in items
    )
    chips = (
        '''      <div class="work-filters" role="group" aria-label="Filtrer les réalisations">
        <button class="chip" type="button" data-filter="all" aria-pressed="true">Tout</button>
        <button class="chip" type="button" data-filter="site" aria-pressed="false">Sites & parcours</button>
        <button class="chip" type="button" data-filter="outil" aria-pressed="false">Outils métier</button>
      </div>'''
        if filters
        else ""
    )
    return f"{chips}\n      <ul class=\"work\">\n{rows}\n      </ul>"


STEPS = [
    ("Comprendre", "Un échange pour identifier ce qui vous fait perdre du temps et ce qui compte pour vos clients."),
    ("Cadrer", "Un périmètre écrit, un prix et des étapes : vous savez ce qui sera livré avant de commencer."),
    ("Construire", "Des maquettes validées, puis un développement par étapes que vous suivez et testez."),
    ("Accompagner", "Mise en ligne, prise en main, sauvegardes et suivi : un interlocuteur qui reste disponible."),
]


def build():
    expertises = "\n".join(
        f'        <article class="reveal"><span class="num">0{i + 1}</span><h3 class="h3">{t}</h3><p>{d}</p></article>'
        for i, (t, d) in enumerate(EXPERTISES)
    )
    steps = "\n".join(f"        <li class=\"reveal\"><h3 class=\"h3\">{t}</h3><p>{d}</p></li>" for t, d in STEPS)

    page("index.html", "NAFIS — Sites, outils métier et automatisation", "Agence numérique à Metz : sites, outils métier, automatisations et conformité pour les entreprises de Lorraine et du Luxembourg.", f"""    <section class="world" aria-labelledby="titre">
      <div class="world-scene"></div>
      <p class="world-context" aria-live="polite"></p>
      <div class="wrap hero">
        <p class="kicker">Agence numérique · Metz, Nancy, Luxembourg</p>
        <h1 id="titre" class="display" style="margin:16px 0 24px;max-width:14ch">Des outils numériques qui travaillent <em class="ed">pour vous</em>.</h1>
        <p class="lede">NAFIS conçoit et développe des sites, des outils métier et des automatisations pour les entreprises qui veulent gagner du temps et mieux servir leurs clients. Un seul interlocuteur, du cadrage à la maintenance.</p>
        <div class="hero-actions">
          {cta("devis.html", "Estimer mon projet", "C'est parti")}
          {cta("realisations.html", "Voir les réalisations", "Voir les réalisations", ghost=True)}
        </div>
      </div>
      <p class="world-credit"></p>
    </section>

    <section class="band" aria-labelledby="expertises">
      <div class="wrap">
        <div class="band-head">
          <h2 id="expertises" class="h2">Ce que nous construisons.</h2>
          <p class="lede">Du site qui donne confiance à l'outil qui organise votre activité. Chaque projet part d'un problème concret, jamais d'un modèle tout fait.</p>
        </div>
        <div class="expertises">
{expertises}
        </div>
      </div>
    </section>

    <section class="band" aria-labelledby="travaux">
      <div class="wrap">
        <div class="band-head">
          <h2 id="travaux" class="h2">Réalisations récentes.</h2>
          <p class="lede">Sites publiés et prototypes interactifs. Les prototypes utilisent exclusivement des données fictives.</p>
        </div>
{work_list(WORK[:5], filters=False)}
        <p style="margin-top:24px"><a href="realisations.html">Toutes les réalisations →</a></p>
      </div>
    </section>

    <section class="band" aria-labelledby="methode">
      <div class="wrap">
        <div class="band-head"><h2 id="methode" class="h2">Une méthode simple.</h2><p class="lede">Vous savez à chaque étape ce qui est fait, ce qui reste à faire et combien cela coûte.</p></div>
        <ol class="steps">
{steps}
        </ol>
      </div>
    </section>

    <section class="band" aria-labelledby="offres">
      <div class="wrap">
        <div class="band-head"><h2 id="offres" class="h2">Des prix affichés.</h2><p class="lede">Commencez par l'audit offert, ou estimez directement votre projet.</p></div>
        <div id="offers" class="offers" data-limit="3" aria-live="polite"><p class="muted">Chargement des prestations…</p></div>
        <p style="margin-top:32px">{cta("prestations.html", "Toutes les prestations", "Voir le détail", ghost=True)}</p>
      </div>
    </section>""", "index.html")

    page("prestations.html", "Prestations et tarifs — NAFIS", "Audit, mise en conformité, maintenance, sites vitrines, parcours métier et outils sur mesure : prestations et tarifs indicatifs.", """    <section class="band" aria-labelledby="titre">
      <div class="wrap">
        <div class="band-head"><div><p class="kicker">Prestations</p><h1 id="titre" class="h1" style="margin-top:16px">Prestations et tarifs.</h1></div>
        <p class="lede">Des tarifs indicatifs publiés. Chaque devis précise le montant total, le périmètre et le régime de TVA applicable ; domaine, hébergement et abonnements tiers sont détaillés à part.</p></div>
        <div id="offers" class="offers" aria-live="polite"><p class="muted">Chargement des prestations…</p></div>
        <p id="catalogue-meta" class="catalogue-meta"></p>
      </div>
    </section>""", "prestations.html")

    page("realisations.html", "Réalisations — NAFIS", "Sites publiés, outils métier et prototypes : restaurants, santé, automobile, événementiel, BTP et paie luxembourgeoise.", f"""    <section class="band" aria-labelledby="titre">
      <div class="wrap">
        <div class="band-head"><div><p class="kicker">Réalisations</p><h1 id="titre" class="h1" style="margin-top:16px">Des projets pour des métiers différents.</h1></div>
        <p class="lede">Les sites publiés s'ouvrent directement. Les prototypes et démonstrations utilisent exclusivement des données fictives.</p></div>
        <figure class="reel reveal" style="margin:0 0 64px">
          <video controls preload="none" poster="showreel-poster.webp" playsinline><source src="showreel-soufiane.mp4" type="video/mp4">Votre navigateur ne lit pas cette vidéo.</video>
        </figure>
{work_list(WORK)}
      </div>
    </section>""", "realisations.html")

    page("agence.html", "L'agence — NAFIS", "NAFIS, agence numérique fondée à Metz par Soufiane El Rhadi : méthode, valeurs et engagements.", f"""    <section class="band" aria-labelledby="titre">
      <div class="wrap">
        <div class="band-head"><div><p class="kicker">L'agence</p><h1 id="titre" class="h1" style="margin-top:16px">Simplicité et exigence.</h1></div>
        <p class="lede">NAFIS signifie « précieux ». Le temps de nos clients l'est : chaque outil doit en faire gagner, sans ajouter de complexité.</p></div>
        <div class="split">
          <div class="measure">
            <h2 class="h3">Le fondateur</h2>
            <p>NAFIS est fondée à Metz par Soufiane El Rhadi, développeur full-stack formé en MIAGE. Son parcours en support applicatif et en ingénierie chez Proximus Luxembourg — logiciels de paie, bases SQL Server, automatisation — l'a convaincu d'une chose : un bon outil se construit autour du métier de ceux qui l'utilisent.</p>
            <h2 class="h3" style="margin-top:32px">Nos engagements</h2>
            <ul>
              <li>Un périmètre et un prix écrits avant de commencer.</li>
              <li>Aucun chiffre, avis ou référence inventés : seulement des réalisations que vous pouvez ouvrir.</li>
              <li>Vos données restent les vôtres : hébergement européen privilégié, conformité RGPD, accès documentés.</li>
              <li>Un interlocuteur unique, du premier échange à la maintenance.</li>
            </ul>
          </div>
          <aside class="panel">
            <p class="kicker">Zone d'intervention</p>
            <p class="h3" style="margin:12px 0">Metz, Nancy, Luxembourg</p>
            <p class="muted">Rendez-vous sur place en Lorraine et au Luxembourg ; à distance partout en France et en Belgique.</p>
            {cta("contact.html", "Prendre contact", "Écrire à l'agence")}
          </aside>
        </div>
        <h2 class="h2" style="margin:96px 0 32px">Notre méthode.</h2>
        <ol class="steps">
{steps}
        </ol>
      </div>
    </section>""", "agence.html")

    page("devis.html", "Simulateur de devis — NAFIS", "Estimez votre projet à partir des tarifs publiés, puis envoyez votre demande : un devis précis vous est adressé.", """    <section class="band" id="devis" aria-labelledby="titre">
      <div class="wrap">
        <div class="band-head"><div><p class="kicker">Simulateur</p><h1 id="titre" class="h1" style="margin-top:16px">Estimez votre projet.</h1></div>
        <p class="lede">Une estimation transparente à partir des tarifs publiés. Elle n'engage ni vous ni l'agence : le devis définitif précise le périmètre, le montant total et la TVA.</p></div>
        <div class="split">
          <form id="simulator" class="panel" onsubmit="return false" aria-label="Simulation">
            <fieldset><legend>1. Votre besoin</legend><div id="sim-services"><p class="muted">Chargement…</p></div></fieldset>
            <fieldset id="sim-options-set" hidden><legend>2. Options</legend><div id="sim-options"></div></fieldset>
          </form>
          <div class="sticky">
            <div class="panel" aria-live="polite">
              <p class="kicker">Estimation indicative</p>
              <p id="sim-total" class="total">—</p>
              <div id="sim-lines"></div>
              <p class="note" style="margin-top:16px">Prix indicatifs hors options sur mesure ; « sur devis » signifie qu'un cadrage est nécessaire.</p>
            </div>
            <form class="panel" name="devis" method="POST" data-netlify="true" netlify-honeypot="website_hp" data-lead style="margin-top:16px" novalidate aria-label="Demande de devis">
              <input type="hidden" name="form-name" value="devis">
              <p class="h3" style="margin:0 0 16px">Recevoir mon devis</p>
              <div class="field"><label for="d-name">Nom</label><input id="d-name" name="full_name" type="text" autocomplete="name" required></div>
              <div class="field"><label for="d-email">Email</label><input id="d-email" name="email" type="email" autocomplete="email" required></div>
              <div class="field"><label for="d-company">Entreprise (facultatif)</label><input id="d-company" name="company" type="text" autocomplete="organization"></div>
              <div class="field"><label for="d-msg">Précisions (facultatif)</label><textarea id="d-msg" name="message" rows="4"></textarea></div>
              <input class="hp" name="website_hp" tabindex="-1" autocomplete="off" aria-hidden="true">
              <button class="btn" type="submit"><span class="swap"><span>Envoyer ma demande</span><span aria-hidden="true">Je reçois mon devis</span></span></button>
              <p class="status-msg" role="status" style="margin-top:12px"></p>
              <p class="note">Vos coordonnées servent uniquement à répondre à cette demande (voir <a href="confidentialite.html">confidentialité</a>).</p>
            </form>
          </div>
        </div>
      </div>
    </section>""", "devis.html")

    page("contact.html", "Contact — NAFIS", "Expliquez simplement votre besoin : réponse sous un jour ouvré.", """    <section class="band" aria-labelledby="titre">
      <div class="wrap">
        <div class="band-head"><div><p class="kicker">Contact</p><h1 id="titre" class="h1" style="margin-top:16px">Expliquez simplement ce dont vous avez besoin.</h1></div>
        <p class="lede">Une réponse sous un jour ouvré. Vous pouvez aussi appeler le 07 66 16 80 39.</p></div>
        <div class="split">
          <form class="panel" name="contact" method="POST" data-netlify="true" netlify-honeypot="website_hp" data-lead novalidate aria-label="Formulaire de contact">
            <input type="hidden" name="form-name" value="contact">
            <div class="field"><label for="c-name">Nom</label><input id="c-name" name="full_name" type="text" autocomplete="name" required></div>
            <div class="field"><label for="c-email">Email</label><input id="c-email" name="email" type="email" autocomplete="email" required></div>
            <div class="field"><label for="c-phone">Téléphone (facultatif)</label><input id="c-phone" name="phone" type="tel" autocomplete="tel"></div>
            <div class="field"><label for="c-company">Entreprise (facultatif)</label><input id="c-company" name="company" type="text" autocomplete="organization"></div>
            <div class="field"><label for="c-site">Site actuel (facultatif)</label><input id="c-site" name="website_url" type="url" inputmode="url" placeholder="https://"></div>
            <div class="field"><label for="c-interest">Sujet</label>
              <select id="c-interest" name="service_interest"><option value="site-web">Site ou parcours client</option><option value="api-b2b">Outil métier ou intégration</option><option value="audit-securite-rgpd">Sécurité et conformité RGPD</option><option value="maintenance">Maintenance et suivi mensuel</option><option value="autre" selected>Autre</option></select></div>
            <div class="field"><label for="c-msg">Votre message</label><textarea id="c-msg" name="message" required></textarea></div>
            <input class="hp" name="website_hp" tabindex="-1" autocomplete="off" aria-hidden="true">
            <button class="btn" type="submit"><span class="swap"><span>Envoyer</span><span aria-hidden="true">C'est envoyé dans un instant</span></span></button>
            <p class="status-msg" role="status" style="margin-top:12px"></p>
            <p class="note">Vos coordonnées servent uniquement à répondre à votre demande (voir <a href="confidentialite.html">confidentialité</a>).</p>
          </form>
          <aside class="panel">
            <p class="kicker">Directement</p>
            <p style="margin:12px 0 4px"><a href="mailto:soufiane.erd@gmail.com">soufiane.erd@gmail.com</a></p>
            <p style="margin:0"><a href="tel:+33766168039">07 66 16 80 39</a></p>
            <p class="muted" style="margin-top:16px">Metz, Nancy, Luxembourg — rendez-vous sur place ou en visio.</p>
          </aside>
        </div>
      </div>
    </section>""", "contact.html")


if __name__ == "__main__":
    build()
    print("Pages générées.")
