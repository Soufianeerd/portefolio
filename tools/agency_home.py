"""Accueil orienté services, sans galerie de créations."""
import html

def home(profiles, poles):
    esc = html.escape
    service_rows = []
    order = ["digital","growth","commerce","intelligence","it-services","repair","academy","partners"]
    names = {"digital":"Sites web & applications","growth":"Référencement & visibilité","commerce":"E-commerce & parcours clients","intelligence":"IA & automatisation","it-services":"Sécurité & maintenance","repair":"Assistance informatique","academy":"Formation & accompagnement","partners":"Partenariats technologiques"}
    for pole in sorted(poles, key=lambda p: order.index(p["id"])):
        caps = "".join(f"<li>{esc(v)}</li>" for v in pole["capabilities"])
        service_rows.append(f'''<details class="service-detail" id="pole-{esc(pole['id'])}">
            <summary><span>{esc(names[pole['id']])}</span><span class="service-plus" aria-hidden="true"></span></summary>
            <div class="service-expanded"><p>{esc(pole['description'])}</p><ul>{caps}</ul><a href="{esc(pole['ctaHref'])}" class="service-link">Parler de ce service <span aria-hidden="true">↗</span></a></div>
        </details>''')
    return '''<section class="agency-hero" aria-labelledby="hero-title">
      <div class="hero-copy">
        <p class="agency-kicker"><span></span> Agence digitale indépendante</p>
        <h1 id="hero-title">Le digital au service de <em>votre activité.</em></h1>
        <p class="agency-intro">Sites web, solutions métier, référencement et intelligence artificielle. De la création à la maintenance, nous simplifions votre quotidien numérique.</p>
        <div class="agency-actions">
          <a class="btn primary" href="devis.html">Parlons de votre projet <span aria-hidden="true">↗</span></a>
          <a class="agency-text-link" href="#services">Explorer les services <span aria-hidden="true">↓</span></a>
        </div>
        <p class="hero-area">Grand Est · Île-de-France · Luxembourg · À distance</p>
      </div>
      <figure class="local-photo" data-local-photo>
        <div class="photo-frame">
          <img id="local-image" src="assets/photographs/desk.webp" alt="Mains sur un ordinateur portable dans un espace de travail lumineux" width="1200" height="800" fetchpriority="high">
          <div class="photo-caption"><p id="photo-location">Un espace de travail numérique</p><a id="photo-credit" href="https://commons.wikimedia.org/wiki/File:Work_space_(Unsplash).jpg" target="_blank" rel="noopener noreferrer">NordWood Themes · CC0 ↗</a></div>
        </div>
        <figcaption class="photo-control">
          <div><label for="city-choice">Votre ville</label><select id="city-choice"><option value="auto">Automatique</option><option value="paris">Paris</option><option value="evry">Évry-Courcouronnes</option><option value="metz">Metz</option><option value="nancy">Nancy</option><option value="strasbourg">Strasbourg</option><option value="luxembourg">Luxembourg</option><option value="neutral">Sans localisation</option></select></div>
          <span id="city-status" role="status">Photographie d’illustration</span>
        </figcaption>
      </figure>
    </section>
    <section class="agency-service-section" id="services" aria-labelledby="services-title">
      <div class="wrap service-layout">
        <div class="service-intro">
          <p class="agency-kicker">Nos services</p>
          <h2 id="services-title">Développer.<br>Automatiser.<br><em>Faire grandir.</em></h2>
          <p>Un accompagnement adapté à vos objectifs : attirer de nouveaux clients, gagner du temps et sécuriser vos outils.</p>
          <figure class="service-photo"><img src="assets/photographs/workspace.webp" alt="Deux personnes travaillant sur des ordinateurs dans un bâtiment lumineux" width="1200" height="800" loading="lazy"><figcaption>Photo d’illustration · <a href="https://commons.wikimedia.org/wiki/File:The_break_(Unsplash).jpg" target="_blank" rel="noopener noreferrer">Johan Mouchet · CC0</a></figcaption></figure>
          <a class="agency-text-link" href="prestations.html">Voir le catalogue complet <span aria-hidden="true">↗</span></a>
        </div>
        <div class="service-list" id="poles">''' + "".join(service_rows) + '''</div>
      </div>
    </section>
    <section class="agency-offers" id="offres" aria-labelledby="offres-title">
      <div class="wrap">
        <div class="agency-section-head"><div><p class="agency-kicker">Tarifs de départ</p><h2 id="offres-title">Des solutions<br>qui s’adaptent à vous.</h2></div><p>Un devis clair avant chaque mission. Pour commencer, choisissez l’offre adaptée à vos besoins.</p></div>
        <div class="offer-lineup">
          <article><p>Audit sécurité &amp; RGPD</p><h3>Gratuit</h3><span>Diagnostic initial de votre site et plan d’action.</span><a href="devis.html?prestation=audit-securite-rgpd">Demander un audit ↗</a></article>
          <article><p>Site web professionnel</p><h3><small>Dès</small> 549 €</h3><span>Design sur mesure, mobile, formulaire et SEO technique de base.</span><a href="devis.html?prestation=site-vitrine">Estimer mon site ↗</a></article>
          <article><p>Maintenance PME</p><h3>89 €<small>/mois</small></h3><span>Surveillance, sauvegardes selon les accès et suivi mensuel.</span><a href="devis.html?prestation=maintenance-pme">Découvrir la maintenance ↗</a></article>
          <article><p>Maintenance associations</p><h3>90 €<small>/mois</small></h3><span>Maintenance, actualisation des contenus et visibilité locale.</span><a href="devis.html?prestation=maintenance-associations">Découvrir la maintenance ↗</a></article>
        </div>
        <a class="agency-text-link" href="prestations.html">Toutes les prestations et tarifs ↗</a>
      </div>
    </section>
    <section class="section agency-profiles" id="profils" aria-labelledby="profils-title">
      <div class="wrap"><div class="agency-section-head"><div><p class="agency-kicker">Pour qui ?</p><h2 id="profils-title">Votre activité.<br>Vos besoins.</h2></div><p>Sélectionnez votre secteur pour découvrir les services les plus pertinents.</p></div>
      ''' + profiles + '''</div>
    </section>
    <section class="agency-final" id="contact"><div class="wrap"><div><p class="agency-kicker">Un projet en tête ?</p><h2>Faisons avancer<br>votre entreprise.</h2><p>Décrivez votre besoin, nous définissons ensemble la meilleure solution.</p></div><div class="agency-actions"><a class="btn primary" href="contact.html">Prendre contact ↗</a><a class="agency-text-link" href="devis.html">Simuler un devis ↗</a></div></div></section>'''
