"""Génère les 6 pages principales du site public v2 (architecture technologique 8 pôles + Living World).

Usage : python3 tools/build_v2.py
Préserve : config.js, business-os.js, netlify.toml, pages légales, demos/, SEO, Netlify Forms.
Zéro identité figée autour du nom provisoire NAFIS. Zéro tarif non validé.
"""
from __future__ import annotations

import html
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE_URL = "https://soufianeerd.netlify.app"

# Nom d'enseigne adaptable facilement (NAFIS reste uniquement un nom de travail interne)
BRAND_SHORT = "SER Studio"
BRAND_SUB = "Ingénierie · Systèmes · IA"
BRAND_LEGAL = "Soufiane El Rhadi — Entreprise technologique indépendante"

NAV = [
    ("index.html", "Accueil"),
    ("prestations.html", "Prestations"),
    ("realisations.html", "Réalisations"),
    ("devis.html", "Simulateur"),
    ("agence.html", "Entreprise"),
    ("contact.html", "Contact"),
]

ICONS = {
    "layers": '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
    "cpu": '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/></svg>',
    "shield": '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>',
    "sparkles": '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/></svg>',
    "trending": '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>',
    "graduation": '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>',
    "bag": '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>',
    "handshake": '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m11 17 2 2a1 1 0 1 0 3-3"/><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4"/><path d="m21 3 1 11h-2"/><path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3"/><path d="M3 4h8"/></svg>',
}

BOOT = """<script>
(function(){var d=document.documentElement;d.classList.add("js");var g=function(k){try{return localStorage.getItem(k)}catch(e){return null}};
var q=new URLSearchParams(location.search);var t=q.get("theme")||g("site-theme")||"dark";
d.dataset.theme=t==="system"?(matchMedia("(prefers-color-scheme:light)").matches?"light":"dark"):(t==="light"?"light":"dark");
d.dataset.direction=q.get("direction")||g("site-direction")||"obsidian";
if(g("site-motion")==="off")d.dataset.motion="off";})();
</script>"""

POLES = json.loads((ROOT / "data" / "poles.json").read_text(encoding="utf-8"))
PROJECTS = json.loads((ROOT / "data" / "projects.json").read_text(encoding="utf-8"))

PROFILES = [
    (
        "associations",
        "Associations & structures locales",
        "Un site clair, conforme RGPD et simple à faire vivre, sans jargon ni dépendance opaque.",
        "De l'audit sécurité & RGPD offert jusqu'à votre site vitrine, la gestion des adhérents/demandes et des ateliers pratiques pour vos bénévoles.",
        [
            ("Présence claire & rapide", "Site structuré pour présenter vos actions, événements et formulaires d'adhésion ou contact."),
            ("Conformité RGPD maîtrisée", "Pages légales, zéro traceur intrusif, sauvegardes et hébergement européen privilégié."),
            ("Autonomie de l'équipe", "Prise en main guidée (pôle Academy) et suivi transparent sur devis."),
        ],
        "devis.html?prestation=audit-securite-rgpd",
        "Demander l'audit RGPD offert",
    ),
    (
        "commerces",
        "Commerces & restaurants",
        "Des parcours mobiles fluides qui transforment les recherches locales en réservations et commandes.",
        "Expérience prouvée sur des projets concrets comme Maddak OS, Tanti Gusti II, La Gazella ou SFPAuto : cartes QR, commande en ligne et gestion établissement.",
        [
            ("Carte QR, commande & click-and-collect", "Parcours mobile instantané, multilingue si besoin, relié à votre organisation en salle ou boutique."),
            ("E-commerce sécurisé", "Catalogue, variantes, paiement Stripe, gestion des stocks et back-office clair."),
            ("Visibilité locale (Growth)", "Optimisation Google, vitesse mobile et lisibilité par les moteurs IA (GEO)."),
        ],
        "devis.html?prestation=commerce-commande",
        "Estimer un projet commerce",
    ),
    (
        "pme",
        "PME, cabinets & indépendants",
        "Remplacer les tableurs dispersés et ressaisies manuelles par des outils métier fiables.",
        "Sites web professionnels, simulateurs de devis, CRM sur mesure (type MonService), automatisations supervisées et sécurité informatique.",
        [
            ("Outils métier développés par étapes", "Clients, dossiers, devis, planning et portails clients isolés, livrés de façon incrémentale."),
            ("Automatisations & IA maîtrisées", "Veille, relances, synthèses et workflows sous contrôle humain strict."),
            ("Un seul interlocuteur technique", "Du cadrage écrit à la mise en ligne, avec propriété totale de vos données."),
        ],
        "devis.html?prestation=outil-metier-crm",
        "Cadrer un outil métier",
    ),
    (
        "partenaires",
        "Partenaires & collaborations cadre",
        "Des environnements cloisonnés et auditables pour travailler ensemble dans la durée.",
        "Architecture multi-espaces avec séparation stricte des données, accès SSO, gouvernance contractuelle et indicateurs agrégés.",
        [
            ("Cloisonnement strict des données", "Chaque espace partenaire reste isolé ; aucune donnée confidentielle ne circule entre activités."),
            ("Pilotage & transparence", "Indicateurs agrégés, traçabilité et validations explicites avant toute action externe."),
            ("Cadre contractuel clair", "Collaboration formalisée par convention avant ouverture de production."),
        ],
        "contact.html?sujet=partners",
        "Discuter d'un partenariat",
    ),
]


def esc(val: str) -> str:
    return html.escape(val, quote=True)


def render_poles() -> str:
    cards = []
    for p in POLES:
        caps = "".join(f"<li>{esc(c)}</li>" for c in p["capabilities"])
        cards.append(
            f"""          <article class="pole-card reveal" id="pole-{esc(p['id'])}">
            <div class="pole-top">
              <span class="pole-ico">{ICONS.get(p['icon'], ICONS['layers'])}</span>
              <span class="pole-code">P{esc(p['code'])}</span>
            </div>
            <h3>{esc(p['name'])}</h3>
            <p>{esc(p['description'])}</p>
            <ul class="pole-caps">{caps}</ul>
            <div class="pole-foot">
              <span class="status-pill" data-s="{esc(p['status'])}">{esc(p['statusLabel'])}</span>
              <a class="pole-link" href="{esc(p['ctaHref'])}">Explorer →</a>
            </div>
          </article>"""
        )
    return "\n".join(cards)


def render_project_card(pr: dict) -> str:
    if pr.get("capture"):
        media = f'<img src="{esc(pr["capture"])}" alt="{esc(pr.get("captureAlt") or pr["name"])}" width="960" height="600" loading="lazy" decoding="async">'
    else:
        media = f"""<div class="project-spec-cover">
              <span class="mono">{esc(pr.get("specBadge") or "Architecture dédiée")}</span>
              <strong style="font-size:22px;letter-spacing:-0.03em">{esc(pr["name"])}</strong>
              <div class="arch-diagram">
                <div class="arch-node">Catalogue<br>Neon PG</div>
                <div class="arch-node">Stripe<br>Webhooks</div>
                <div class="arch-node">Portail<br>Clients</div>
              </div>
            </div>"""
    highlights = "".join(f"<li>{esc(h)}</li>" for h in pr.get("highlights", []))
    ext = ' target="_blank" rel="noopener noreferrer"' if pr["href"].startswith("http") else ""
    primary_lbl = "Ouvrir le projet ↗" if pr["href"].startswith("http") else ("Ouvrir la démo →" if pr["href"].startswith("demos/") else "Discuter de ce type de projet →")
    secondary = ""
    if pr.get("secondaryHref"):
        secondary = f' <a href="{esc(pr["secondaryHref"])}" target="_blank" rel="noopener noreferrer">{esc(pr.get("secondaryLabel", "Lien"))} ↗</a>'
    return f"""          <article class="project-card reveal" data-kind="{esc(pr['kind'])}" data-pole="{esc(pr['pole'])}">
            <div class="project-media">{media}</div>
            <div class="project-body">
              <div class="project-meta">
                <span class="project-sector">{esc(pr['sector'])}</span>
                <span class="status-pill" data-s="{esc(pr['status'])}">{esc(pr['statusLabel'])}</span>
              </div>
              <h3>{esc(pr['name'])}</h3>
              <p>{esc(pr['summary'])}</p>
              <ul class="project-highlights">{highlights}</ul>
              <div class="project-actions">
                <a href="{esc(pr['href'])}"{ext}>{primary_lbl}</a>{secondary}
              </div>
            </div>
          </article>"""


def render_page(path: str, title: str, description: str, body: str, current: str, include_lw: bool = False) -> None:
    nav_html = "\n".join(
        f'          <a href="{href}"{" aria-current=\"page\"" if href == current else ""}>{label}</a>'
        for href, label in NAV
    )
    canonical = SITE_URL + "/" + ("" if path == "index.html" else path)
    lw_script = '  <script src="assets/living-world.js" defer></script>\n' if include_lw else ""
    json_ld = ""
    if path == "index.html":
        json_ld = """  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "SER Studio — Soufiane El Rhadi",
    "url": "https://soufianeerd.netlify.app/",
    "logo": "https://soufianeerd.netlify.app/logo-sr.png",
    "areaServed": ["Metz", "Nancy", "Grand Est", "Luxembourg", "France"],
    "email": "mailto:soufiane.erd@gmail.com",
    "telephone": "+33766168039",
    "description": "Entreprise technologique structurée en 8 pôles : Digital, Repair, IT Services, Intelligence, Growth, Academy, Commerce et Partners."
  }
  </script>
"""

    doc = f"""<!doctype html>
<html lang="fr" data-theme="dark" data-direction="obsidian">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{esc(title)}</title>
  <meta name="description" content="{esc(description)}">
  <link rel="canonical" href="{canonical}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="{esc(title)}">
  <meta property="og:description" content="{esc(description)}">
  <meta property="og:url" content="{canonical}">
  <meta property="og:image" content="{SITE_URL}/showreel-poster.webp">
  <meta name="theme-color" content="#05070c">
  <link rel="preload" href="assets/fonts/instrument-sans-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="assets/fonts/instrument-sans-latin-600-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="icon" href="logo-sr.png">
  {BOOT}
  <link rel="stylesheet" href="assets/site-v2.css">
{json_ld}  <script src="config.js"></script>
{lw_script}  <script src="assets/site-v2.js" defer></script>
  <script src="business-os.js" defer></script>
</head>
<body>
  <a class="skip" href="#contenu">Aller au contenu principal</a>

  <header class="site-header">
    <div class="wrap nav-row">
      <a class="brand" href="index.html" aria-label="{esc(BRAND_SHORT)} — Accueil">
        <span class="brand-mark"><img src="logo-sr.png" alt="" width="22" height="22"></span>
        <span class="brand-text"><b>{esc(BRAND_SHORT)}</b><small>{esc(BRAND_SUB)}</small></span>
      </a>

      <nav id="nav" class="nav-links" aria-label="Navigation principale">
{nav_html}
        <div class="mobile-only">
          <a class="btn secondary" href="#espace-client" data-client-space>Espace client</a>
          <a class="btn primary" href="devis.html">Démarrer un projet →</a>
        </div>
      </nav>

      <div class="nav-actions">
        <button class="icon-btn" type="button" data-theme-toggle aria-label="Changer de thème">
          <span data-theme-ico aria-hidden="true">☀</span>
        </button>
        <a class="btn secondary sm hide-mobile" href="#espace-client" data-client-space>Espace client</a>
        <a class="btn primary sm hide-mobile" href="devis.html">Estimer un projet</a>
        <button class="icon-btn menu-btn" type="button" aria-controls="nav" aria-expanded="false" aria-label="Ouvrir le menu">
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 5h14M2 9h14M2 13h14" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>
        </button>
      </div>
    </div>
  </header>

  <main id="contenu">
{body}
  </main>

  <footer class="site-footer">
    <div class="wrap">
      <div class="footer-grid">
        <div>
          <a class="brand" href="index.html" style="margin-bottom:14px">
            <span class="brand-mark"><img src="logo-sr.png" alt="" width="22" height="22"></span>
            <span class="brand-text"><b>{esc(BRAND_SHORT)}</b><small>{esc(BRAND_SUB)}</small></span>
          </a>
          <p class="note" style="font-size:14px;max-width:40ch">Entreprise technologique structurée en 8 pôles : sites, applications métier, commerce, sécurité, IA maîtrisée et accompagnement. Metz · Nancy · Luxembourg et à distance.</p>
        </div>
        <div>
          <h2>Navigation</h2>
          <ul>
            <li><a href="index.html#poles">Les 8 pôles</a></li>
            <li><a href="prestations.html">Prestations &amp; tarifs</a></li>
            <li><a href="realisations.html">Réalisations</a></li>
            <li><a href="devis.html">Simulateur de devis</a></li>
            <li><a href="previews/directions.html">Directions graphiques</a></li>
          </ul>
        </div>
        <div>
          <h2>Contact &amp; Accès</h2>
          <ul>
            <li><a href="contact.html">Formulaire de contact</a></li>
            <li><a href="mailto:soufiane.erd@gmail.com">soufiane.erd@gmail.com</a></li>
            <li><a href="tel:+33766168039">07 66 16 80 39</a></li>
            <li><a href="#espace-client" data-client-space>Espace client &amp; suivi</a></li>
          </ul>
        </div>
        <div>
          <h2>Légal &amp; Confiance</h2>
          <ul>
            <li><a href="mentions-legales.html">Mentions légales</a></li>
            <li><a href="confidentialite.html">Confidentialité</a></li>
            <li><a href="cookies.html">Cookies (zéro traceur pub)</a></li>
            <li><a href="cgv-cgu.html">CGV / CGU</a></li>
          </ul>
        </div>
      </div>

      <div class="legal-row">
        <span>© <span data-year>2026</span> {esc(BRAND_LEGAL)}</span>
        <div class="prefs">
          <label class="sr-only" for="pref-theme">Thème</label>
          <select id="pref-theme" aria-label="Thème visuel">
            <option value="dark">Sombre</option>
            <option value="light">Clair</option>
            <option value="system">Système</option>
          </select>
          <label class="sr-only" for="pref-direction">Direction artistique</label>
          <select id="pref-direction" aria-label="Direction artistique">
            <option value="obsidian">Obsidian Precision</option>
            <option value="daylight">Daylight Editorial</option>
            <option value="swiss">Sovereign Swiss</option>
          </select>
          <button id="pref-motion" class="chip" type="button" aria-pressed="false">Réduire les animations</button>
        </div>
      </div>
    </div>
  </footer>

  <div id="client-space-modal" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="cs-title" hidden>
    <div class="modal-box">
      <div class="modal-head">
        <div>
          <p class="eyebrow" style="margin-bottom:6px">Portail client sécurisé</p>
          <h2 id="cs-title">Accès à votre espace client</h2>
        </div>
        <button class="icon-btn" type="button" data-modal-close aria-label="Fermer">✕</button>
      </div>
      <p class="note" style="font-size:14.5px;margin-top:0">Votre espace client (suivi de projet, devis, livrables et rapports de sécurité) est hébergé sur notre plateforme Business OS avec isolation par client et authentification renforcée.</p>
      <p class="note" style="font-size:13.5px">Sur cet aperçu statique local, l'URL de production Business OS n'est pas encore reliée. Dès le raccordement du domaine définitif, ce bouton ouvrira directement votre connexion sécurisée.</p>
      <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:20px">
        <a class="btn primary sm" href="contact.html">Demander un accès / lien direct</a>
        <button class="btn secondary sm" type="button" data-modal-close>Fermer</button>
      </div>
    </div>
  </div>
</body>
</html>
"""
    (ROOT / path).write_text(doc, encoding="utf-8")


def build() -> None:
    profile_tabs_html = "\n".join(
        f'          <button class="tab" type="button" role="tab" data-profile-tab="{pid}" aria-selected="{"true" if i == 0 else "false"}">{esc(label)}</button>'
        for i, (pid, label, *_rest) in enumerate(PROFILES)
    )
    profile_panels_html = []
    for i, (pid, label, headline, intro, bullets, href, cta_label) in enumerate(PROFILES):
        lis = "\n".join(f'              <li><b>{esc(b)}</b>{esc(d)}</li>' for b, d in bullets)
        profile_panels_html.append(
            f"""        <div class="profile-panel" role="tabpanel" data-profile-panel="{pid}"{" hidden" if i > 0 else ""}>
          <div>
            <p class="eyebrow">{esc(label)}</p>
            <h3>{esc(headline)}</h3>
            <p class="note" style="font-size:15px;margin:0 0 22px">{esc(intro)}</p>
            <a class="btn primary sm" href="{esc(href)}">{esc(cta_label)} →</a>
          </div>
          <ul class="profile-list">
{lis}
          </ul>
        </div>"""
        )

    featured_cards = "\n".join(render_project_card(p) for p in PROJECTS if p.get("featured"))
    all_cards = "\n".join(render_project_card(p) for p in PROJECTS)
    poles_html = render_poles()

    # ============================== 1. INDEX.HTML ==============================
    index_body = f"""    <section class="hero-world" data-living-world aria-labelledby="hero-title">
      <div class="lw-scene" aria-hidden="true"></div>
      <div class="wrap hero-inner">
        <div class="lw-bar">
          <div class="lw-pill" aria-live="polite">
            <span class="lw-dot" aria-hidden="true"></span>
            <span>Living World · <span data-lw-summary>Metz · chargement…</span></span>
          </div>
          <div class="lw-actions">
            <button class="lw-btn" type="button" data-lw-consent>Adapter à ma ville</button>
            <button class="lw-btn" type="button" data-lw-toggle aria-expanded="false" aria-controls="lw-studio">Personnaliser l'ambiance ▾</button>
          </div>
        </div>

        <div id="lw-studio" class="lw-panel" data-lw-panel hidden>
          <div class="lw-grid">
            <div class="lw-field">
              <label for="lw-city">Ville &amp; monuments</label>
              <select id="lw-city" data-lw-select="city">
                <option value="metz">Metz (Cathédrale &amp; Pompidou)</option>
                <option value="nancy">Nancy (Place Stanislas &amp; Arc Héré)</option>
                <option value="strasbourg">Strasbourg (Notre-Dame &amp; Petite France)</option>
                <option value="luxembourg">Luxembourg (Pont Adolphe &amp; Kirchberg)</option>
                <option value="paris">Paris (Tour Eiffel &amp; Invalides)</option>
                <option value="horizon">Horizon neutre (sans ville)</option>
              </select>
            </div>
            <div class="lw-field">
              <label for="lw-phase">Heure / Lumière</label>
              <select id="lw-phase" data-lw-select="phase">
                <option value="dawn">Aube</option>
                <option value="day">Jour</option>
                <option value="dusk">Crépuscule</option>
                <option value="night">Nuit</option>
              </select>
            </div>
            <div class="lw-field">
              <label for="lw-weather">Météo</label>
              <select id="lw-weather" data-lw-select="weather">
                <option value="clear">Ciel clair</option>
                <option value="cloudy">Nuageux</option>
                <option value="rain">Pluie</option>
                <option value="snow">Neige</option>
                <option value="fog">Brume</option>
              </select>
            </div>
            <div class="lw-field">
              <label for="lw-season">Saison</label>
              <select id="lw-season" data-lw-select="season">
                <option value="spring">Printemps</option>
                <option value="summer">Été</option>
                <option value="autumn">Automne</option>
                <option value="winter">Hiver</option>
              </select>
            </div>
            <div class="lw-field">
              <label for="lw-event">Thème événementiel</label>
              <select id="lw-event" data-lw-select="event">
                <option value="standard">Standard</option>
                <option value="winter-lights">Lumières d'hiver</option>
                <option value="tech-launch">Rentrée Tech</option>
                <option value="cyber-week">Semaine Cybersécurité</option>
                <option value="nocturne">Nocturne Studio</option>
              </select>
            </div>
          </div>
          <div class="lw-panel-foot">
            <span>Monuments affichés : <strong data-lw-landmark>Cathédrale Saint-Étienne · Centre Pompidou-Metz</strong> · <span data-lw-status>Aucune position GPS collectée sans votre clic.</span></span>
            <button class="lw-btn" type="button" data-lw-reset>Réinitialiser (Auto)</button>
          </div>
        </div>

        <div class="hero-content">
          <p class="eyebrow">Ingénierie numérique · 8 pôles · Grand Est &amp; Luxembourg</p>
          <h1 id="hero-title" class="display">Des systèmes, produits et IA <span class="grad">construits pour votre métier.</span></h1>
          <p class="lede">Nous concevons des sites rapides, des outils métier sur mesure, des solutions commerce et des automatisations maîtrisées pour les associations, commerces, restaurants et PME — avec un seul interlocuteur, du cadrage à la maintenance.</p>
          <div class="hero-cta">
            <a class="btn primary" href="devis.html">Simuler mon projet →</a>
            <a class="btn secondary" href="realisations.html">Explorer les réalisations</a>
            <a class="btn secondary" href="#poles">Découvrir les 8 pôles</a>
          </div>
        </div>

        <div class="hero-metrics" aria-label="Repères factuels de l'entreprise">
          <div class="metric"><b>8 pôles</b><span>Digital, IT, IA, Commerce, Growth, Repair, Academy, Partners</span></div>
          <div class="metric"><b>12+ projets</b><span>Sites publiés, SaaS métier et démos ouvrables directement</span></div>
          <div class="metric"><b>100 % souverain</b><span>Code propre, zéro traceur pub, hébergement UE privilégié</span></div>
          <div class="metric"><b>Audit offert</b><span>Diagnostic sécurité &amp; RGPD noté sur 100 sans engagement</span></div>
        </div>
      </div>
    </section>

    <section class="section" id="profils" aria-labelledby="profils-title">
      <div class="wrap">
        <div class="sec-head">
          <div>
            <p class="eyebrow">Parcours par besoin</p>
            <h2 id="profils-title">Une réponse concrète selon votre structure.</h2>
          </div>
          <p>Sélectionnez votre profil pour voir ce que nous déployons réellement et par où commencer sans sur-investir.</p>
        </div>
        <div class="tabs" role="tablist" aria-label="Profils d'organisations">
{profile_tabs_html}
        </div>
{"".join(profile_panels_html)}
      </div>
    </section>

    <section class="section" id="poles" aria-labelledby="poles-title">
      <div class="wrap">
        <div class="sec-head">
          <div>
            <p class="eyebrow">Architecture d'entreprise</p>
            <h2 id="poles-title">Huit pôles complémentaires, zéro promesse floue.</h2>
          </div>
          <p>Chaque pôle indique clairement son niveau de disponibilité actuel : prestation immédiatement mobilisable, sur demande ou sous convention.</p>
        </div>
        <div class="bento-poles">
{poles_html}
        </div>
      </div>
    </section>

    <section class="section" id="realisations-home" aria-labelledby="work-title">
      <div class="wrap">
        <div class="sec-head">
          <div>
            <p class="eyebrow">Preuves réelles</p>
            <h2 id="work-title">Réalisations &amp; produits existants.</h2>
          </div>
          <p>Captures réelles des projets publics et démonstrations sur données fictives. Aucun faux témoignage ni capture inventée.</p>
        </div>
        <div class="projects-grid">
{featured_cards}
        </div>
        <div style="margin-top:28px;display:flex;flex-wrap:wrap;gap:12px">
          <a class="btn primary" href="realisations.html">Voir les 12 réalisations &amp; le showreel →</a>
          <a class="btn secondary" href="previews/directions.html">Comparer les 3 directions graphiques</a>
        </div>
      </div>
    </section>

    <section class="section" aria-labelledby="offres-home-title">
      <div class="wrap">
        <div class="sec-head">
          <div>
            <p class="eyebrow">Transparence</p>
            <h2 id="offres-home-title">Prestations autorisées &amp; cadrage clair.</h2>
          </div>
          <p>Seuls les tarifs validés sont affichés. Chaque projet spécifique fait l'objet d'un devis écrit précisant le périmètre, les délais et le régime de TVA.</p>
        </div>
        <div id="offers" data-limit-activities="2" data-limit="3" aria-live="polite"><p class="note">Chargement des prestations…</p></div>
        <div style="margin-top:28px;display:flex;flex-wrap:wrap;gap:12px">
          <a class="btn primary" href="devis.html">Ouvrir le simulateur de devis →</a>
          <a class="btn secondary" href="prestations.html">Toutes les prestations</a>
        </div>
      </div>
    </section>

    <section class="section" aria-labelledby="methode-title">
      <div class="wrap">
        <div class="sec-head">
          <div>
            <p class="eyebrow">Ingénierie &amp; suivi</p>
            <h2 id="methode-title">Quatre étapes lisibles du diagnostic à l'exploitation.</h2>
          </div>
          <p>Vous gardez la maîtrise de votre calendrier, de votre budget et de vos accès techniques à chaque étape.</p>
        </div>
        <ol class="steps-grid">
          <li class="reveal"><h3>Diagnostiquer</h3><p>Un échange direct ou un audit sécurité &amp; RGPD offert pour identifier les vrais leviers prioritaires.</p></li>
          <li class="reveal"><h3>Cadrer par écrit</h3><p>Périmètre précis, livrables, montant total et jalons validés avant d'écrire la première ligne.</p></li>
          <li class="reveal"><h3>Construire &amp; tester</h3><p>Aperçus fonctionnels réguliers sur environnement de prévisualisation, contrôles mobile et sécurité.</p></li>
          <li class="reveal"><h3>Déployer &amp; suivre</h3><p>Mise en ligne maîtrisée, prise en main de votre équipe, sauvegardes et accompagnement continu.</p></li>
        </ol>
      </div>
    </section>

    <section class="section" style="border-bottom:0">
      <div class="wrap">
        <div class="cta-banner">
          <div>
            <p class="eyebrow" style="margin-bottom:10px">Prêt à structurer votre projet ?</p>
            <h2>Obtenez une estimation claire en 2 minutes.</h2>
            <p>Simulez votre besoin en ligne ou décrivez directement votre situation : réponse humaine sous un jour ouvré.</p>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:12px">
            <a class="btn primary" href="devis.html">Simuler un devis →</a>
            <a class="btn secondary" href="contact.html">Prendre contact</a>
          </div>
        </div>
      </div>
    </section>"""

    render_page(
        "index.html",
        f"{BRAND_SHORT} — Entreprise technologique : Digital, IT, IA, Commerce & 8 pôles",
        "Entreprise technologique dans le Grand Est et au Luxembourg : sites web, outils métier, e-commerce, sécurité RGPD, automatisations et IA maîtrisée.",
        index_body,
        "index.html",
        include_lw=True,
    )

    # ============================== 2. PRESTATIONS.HTML ==============================
    prestations_body = """    <section class="section" aria-labelledby="titre">
      <div class="wrap">
        <div class="sec-head">
          <div>
            <p class="eyebrow">Catalogue autorisé</p>
            <h1 id="titre">Prestations &amp; tarifs validés.</h1>
          </div>
          <p>Seuls les tarifs formellement autorisés sont publiés. Toute prestation en cours de cadrage ou dépendant du périmètre exact est proposée sur devis écrit.</p>
        </div>
        <div id="offers" aria-live="polite"><p class="note">Chargement des prestations…</p></div>
        <p id="catalogue-meta" class="note" style="margin-top:28px"></p>
      </div>
    </section>"""

    render_page(
        "prestations.html",
        f"Prestations et tarifs — {BRAND_SHORT}",
        "Prestations par pôle : Digital, IT Services & sécurité RGPD, Intelligence, Growth, Commerce, Repair, Academy et Partners.",
        prestations_body,
        "prestations.html",
    )

    # ============================== 3. REALISATIONS.HTML ==============================
    realisations_body = f"""    <section class="section" aria-labelledby="titre">
      <div class="wrap">
        <div class="sec-head">
          <div>
            <p class="eyebrow">Portfolio vérifiable</p>
            <h1 id="titre">Des réalisations concrètes, ouvrables et documentées.</h1>
          </div>
          <p>Sites publiés en production, applications métier, démonstrations interactives sur données fictives et architectures e-commerce.</p>
        </div>

        <figure class="reel reveal">
          <video controls preload="none" poster="showreel-poster.webp" playsinline>
            <source src="showreel-soufiane.mp4" type="video/mp4">
            Votre navigateur ne prend pas en charge la lecture vidéo.
          </video>
        </figure>

        <div class="filter-row" role="group" aria-label="Filtrer les réalisations">
          <button class="chip" type="button" data-proj-filter="all" aria-pressed="true">Tout ({len(PROJECTS)})</button>
          <button class="chip" type="button" data-proj-filter="outil" aria-pressed="false">Outils métier &amp; SaaS</button>
          <button class="chip" type="button" data-proj-filter="commerce" aria-pressed="false">Commerce &amp; Restauration</button>
          <button class="chip" type="button" data-proj-filter="site" aria-pressed="false">Sites &amp; parcours</button>
        </div>

        <div class="projects-grid">
{all_cards}
        </div>
      </div>
    </section>"""

    render_page(
        "realisations.html",
        f"Réalisations — {BRAND_SHORT}",
        "Projets réalisés : Maddak OS, La Gazella, Tanti Gusti II, MonService, MyEvent's, iApsal Flutter, Château de Saulxures, Gesall Workshop et plus.",
        realisations_body,
        "realisations.html",
    )

    # ============================== 4. DEVIS.HTML ==============================
    devis_body = """    <section class="section" id="devis" aria-labelledby="titre">
      <div class="wrap">
        <div class="sec-head">
          <div>
            <p class="eyebrow">Simulateur de devis</p>
            <h1 id="titre">Estimez votre projet en toute clarté.</h1>
          </div>
          <p>Sélectionnez la prestation qui correspond le mieux à votre besoin. L'estimation n'engage aucune des parties : un devis écrit définitif vous est adressé après échange.</p>
        </div>

        <div class="split-2">
          <form id="simulator" class="panel" onsubmit="return false" aria-label="Simulateur de prestation">
            <fieldset>
              <legend>1. Choisissez votre besoin principal</legend>
              <div id="sim-services"><p class="note">Chargement du catalogue…</p></div>
            </fieldset>
            <fieldset id="sim-options-set" hidden>
              <legend>2. Options complémentaires</legend>
              <div id="sim-options"></div>
            </fieldset>
          </form>

          <div class="sticky-col">
            <div class="panel" aria-live="polite" style="margin-bottom:18px">
              <p class="eyebrow" style="margin-bottom:4px">Estimation indicative</p>
              <p id="sim-total" class="sim-total">—</p>
              <div id="sim-lines"></div>
              <p class="note">« Sur devis » indique un périmètre évalué après cadrage écrit. Hébergement, nom de domaine et abonnements tiers sont toujours détaillés séparément.</p>
            </div>

            <form class="panel" name="devis" method="POST" data-netlify="true" netlify-honeypot="website_hp" data-lead novalidate aria-label="Envoyer ma demande de devis">
              <input type="hidden" name="form-name" value="devis">
              <input type="hidden" id="d-interest" name="service_interest" value="site-web">
              <h2 style="margin:0 0 16px;font-size:20px">Recevoir mon devis écrit</h2>
              <div class="field"><label for="d-name">Nom et prénom</label><input id="d-name" name="full_name" type="text" autocomplete="name" required></div>
              <div class="field"><label for="d-email">Adresse email</label><input id="d-email" name="email" type="email" autocomplete="email" required></div>
              <div class="field"><label for="d-company">Organisation / entreprise / association (facultatif)</label><input id="d-company" name="company" type="text" autocomplete="organization"></div>
              <div class="field"><label for="d-msg">Précisions sur votre contexte (facultatif)</label><textarea id="d-msg" name="message" rows="4" placeholder="Délai souhaité, site existant, nombre d'utilisateurs…"></textarea></div>
              <input class="hp" name="website_hp" tabindex="-1" autocomplete="off" aria-hidden="true">
              <button class="btn primary" type="submit" style="width:100%">Envoyer ma demande de devis →</button>
              <p class="status-msg" role="status"></p>
              <p class="note">Vos coordonnées servent uniquement à répondre à cette demande (<a href="confidentialite.html">politique de confidentialité</a>).</p>
            </form>
          </div>
        </div>
      </div>
    </section>"""

    render_page(
        "devis.html",
        f"Simulateur de devis — {BRAND_SHORT}",
        "Simulez votre projet à partir des tarifs autorisés et transmettez votre demande de devis écrit.",
        devis_body,
        "devis.html",
    )

    # ============================== 5. AGENCE.HTML ==============================
    agence_body = f"""    <section class="section" aria-labelledby="titre">
      <div class="wrap">
        <div class="sec-head">
          <div>
            <p class="eyebrow">L'entreprise</p>
            <h1 id="titre">Ingénierie pragmatique, sécurité et souveraineté.</h1>
          </div>
          <p>Une entreprise technologique fondée à Metz par Soufiane El Rhadi, conçue pour livrer des systèmes lisibles, durables et réellement utilisés au quotidien.</p>
        </div>

        <div class="split-2">
          <div class="panel">
            <h2 style="margin:0 0 12px;font-size:22px">Origine &amp; exigence technique</h2>
            <p style="color:var(--ink-2);margin-top:0">Formé en MIAGE avec une expérience en support applicatif et ingénierie logicielle au Luxembourg (moteurs de paie, SQL Server, automatisation), Soufiane El Rhadi structure l'entreprise autour de huit pôles cohérents — sans multiplier les couches commerciales intermédiaires.</p>
            <h3 style="margin:24px 0 10px;font-size:18px">Principes non négociables</h3>
            <ul class="profile-list">
              <li><b>Clarté contractuelle</b>Périmètre, livrables et prix validés par écrit avant démarrage.</li>
              <li><b>Zéro chiffre inventé</b>Seules des réalisations ouvrables et des capacités réellement prêtes sont présentées.</li>
              <li><b>Sécurité &amp; RGPD natifs</b>Isolation des données clients, hébergement européen privilégié, zéro traceur publicitaire.</li>
              <li><b>Contrôle humain sur l'IA</b>Les automatisations et assistants assistent la décision sans jamais agir à l'aveugle.</li>
            </ul>
          </div>

          <aside class="panel">
            <p class="eyebrow">Ancrage &amp; intervention</p>
            <h2 style="margin:0 0 10px;font-size:22px">Metz · Nancy · Luxembourg</h2>
            <p style="color:var(--ink-2);margin-top:0">Rendez-vous sur place en Lorraine et au Luxembourg ; interventions et suivi à distance partout en France et en Belgique.</p>
            <div style="margin-top:20px;display:grid;gap:10px">
              <a class="btn primary" href="devis.html">Estimer un projet →</a>
              <a class="btn secondary" href="contact.html">Prendre rendez-vous / écrire</a>
              <a class="btn secondary" href="previews/directions.html">Voir les 3 directions visuelles</a>
            </div>
          </aside>
        </div>
      </div>
    </section>

    <section class="section" style="border-bottom:0" aria-labelledby="poles-ag">
      <div class="wrap">
        <div class="sec-head">
          <div><p class="eyebrow">Organisation</p><h2 id="poles-ag">Les 8 pôles de l'entreprise.</h2></div>
        </div>
        <div class="bento-poles">
{poles_html}
        </div>
      </div>
    </section>"""

    render_page(
        "agence.html",
        f"L'entreprise — {BRAND_SHORT}",
        "Présentation de l'entreprise technologique fondée à Metz par Soufiane El Rhadi : 8 pôles, méthode d'ingénierie et engagements RGPD.",
        agence_body,
        "agence.html",
    )

    # ============================== 6. CONTACT.HTML ==============================
    contact_body = """    <section class="section" aria-labelledby="titre">
      <div class="wrap">
        <div class="sec-head">
          <div>
            <p class="eyebrow">Contact &amp; rendez-vous</p>
            <h1 id="titre">Décrivez votre besoin simplement.</h1>
          </div>
          <p>Réponse sous un jour ouvré. Échange téléphonique, visio ou rendez-vous sur place à Metz, Nancy et au Luxembourg.</p>
        </div>

        <div class="split-2">
          <form class="panel" name="contact" method="POST" data-netlify="true" netlify-honeypot="website_hp" data-lead novalidate aria-label="Formulaire de contact">
            <input type="hidden" name="form-name" value="contact">
            <div class="field"><label for="c-name">Nom et prénom</label><input id="c-name" name="full_name" type="text" autocomplete="name" required></div>
            <div class="field"><label for="c-email">Adresse email</label><input id="c-email" name="email" type="email" autocomplete="email" required></div>
            <div class="field"><label for="c-phone">Téléphone (facultatif)</label><input id="c-phone" name="phone" type="tel" autocomplete="tel"></div>
            <div class="field"><label for="c-company">Entreprise / association (facultatif)</label><input id="c-company" name="company" type="text" autocomplete="organization"></div>
            <div class="field"><label for="c-site">Site web actuel (facultatif)</label><input id="c-site" name="website_url" type="url" inputmode="url" placeholder="https://"></div>
            <div class="field">
              <label for="c-interest">Pôle ou sujet principal</label>
              <select id="c-interest" name="service_interest">
                <option value="site-web">Digital — Site web ou espace client</option>
                <option value="whatsapp-sales">Commerce — Commande, carte QR ou parcours métier</option>
                <option value="api-b2b">Intelligence / SaaS — Outil métier, CRM ou automatisation</option>
                <option value="audit-securite-rgpd">IT Services — Audit sécurité &amp; RGPD offert</option>
                <option value="maintenance">IT Services — Maintenance &amp; suivi mensuel</option>
                <option value="avis-google">Growth — Visibilité locale, SEO &amp; GEO</option>
                <option value="autre" selected>Repair / Academy / Partners / Autre demande</option>
              </select>
            </div>
            <div class="field"><label for="c-msg">Votre message</label><textarea id="c-msg" name="message" required placeholder="Expliquez en quelques lignes votre activité, votre objectif ou le problème à résoudre…"></textarea></div>
            <input class="hp" name="website_hp" tabindex="-1" autocomplete="off" aria-hidden="true">
            <button class="btn primary" type="submit" style="width:100%">Envoyer ma demande →</button>
            <p class="status-msg" role="status"></p>
            <p class="note">Aucune donnée revendue ; conservation limitée au traitement de votre demande (<a href="confidentialite.html">confidentialité</a>).</p>
          </form>

          <aside class="panel">
            <p class="eyebrow">Accès directs</p>
            <h2 style="margin:0 0 14px;font-size:22px">Échanger directement</h2>
            <ul class="profile-list">
              <li><b>Email direct</b><a href="mailto:soufiane.erd@gmail.com">soufiane.erd@gmail.com</a></li>
              <li><b>Téléphone</b><a href="tel:+33766168039">07 66 16 80 39</a></li>
              <li><b>Zone d'intervention</b>Metz · Nancy · Luxembourg · Visio partout en France</li>
              <li><b>Espace client existant</b><a href="#espace-client" data-client-space>Ouvrir l'accès client →</a></li>
            </ul>
          </aside>
        </div>
      </div>
    </section>"""

    render_page(
        "contact.html",
        f"Contact — {BRAND_SHORT}",
        "Expliquez votre besoin (site web, outil métier, commerce, audit sécurité RGPD, IA ou partenariat) : réponse sous un jour ouvré.",
        contact_body,
        "contact.html",
    )


if __name__ == "__main__":
    build()
    print("Pages v2 générées avec succès.")
