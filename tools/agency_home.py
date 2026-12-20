"""Accueil orienté services, sans galerie de créations."""
import html
from agency_scenes import scene

def home(profiles, poles):
    esc = html.escape
    service_rows = []
    order = ["digital","growth","commerce","intelligence","it-services","repair","academy","partners"]
    names = {"digital":"Sites web & applications","growth":"Référencement & visibilité","commerce":"E-commerce & parcours clients","intelligence":"IA & automatisation","it-services":"Sécurité & maintenance","repair":"Assistance informatique","academy":"Formation & accompagnement","partners":"Partenariats technologiques"}
    for pole in sorted(poles, key=lambda p: order.index(p["id"])):
        key = pole["id"]
        i = order.index(key)
        caps = "".join(f"<li>{esc(v)}</li>" for v in pole["capabilities"])
        photo = scene(key)
        kind = " service-feature" if i < 4 else " service-compact"
        service_rows.append(f'''<article class="service-article{kind} motion-reveal">
            {photo}<div class="service-content">
            <h3>{esc(names[key])}</h3>
            <p>{esc(pole['description'])}</p>
            <details class="service-detail" id="pole-{esc(key)}">
            <summary aria-label="Découvrir : {esc(names[key])}"><span>Découvrir le service</span><span class="service-plus" aria-hidden="true"></span></summary>
            <div class="service-expanded"><ul>{caps}</ul><a href="{esc(pole['ctaHref'])}" class="service-link">Parler de ce service <span aria-hidden="true">↗</span></a></div>
            </details></div>
        </article>''')
    return '''<section class="agency-hero cinematic-hero city-immersion" aria-labelledby="hero-title">
      <div class="local-photo" data-local-photo aria-hidden="true">
        <div class="photo-frame">
          <img id="local-image" src="assets/photographs/desk.webp" alt="" width="1200" height="800" fetchpriority="high">
          <img id="local-previous" class="photo-previous" alt="" width="1200" height="800">
        </div>
      </div>
      <div class="hero-copy">
        <div class="hero-lead">
          <p class="agency-kicker">Agence digitale indépendante</p>
          <h1 id="hero-title"><span>Des outils numériques</span><span>qui simplifient votre activité.</span></h1>
        </div>
        <div class="hero-aside">
          <p class="agency-intro">Sites web, solutions métier, visibilité et intelligence artificielle. De la création à la maintenance.</p>
          <div class="agency-actions">
            <a class="btn primary" href="contact.html">Parlons de votre projet <span aria-hidden="true">↗</span></a>
            <a class="agency-text-link" href="#services">Explorer les services <span aria-hidden="true">↓</span></a>
          </div>
        </div>
      </div>
    </section>
    <section class="agency-service-section" id="services" aria-labelledby="services-title">
      <div class="wrap">
        <div class="experience-heading motion-reveal"><div><p class="agency-kicker">Nos services</p><h2 id="services-title">Des solutions<br>qui vous font avancer.</h2></div><a class="agency-text-link" href="prestations.html">Voir toutes les prestations <span aria-hidden="true">↗</span></a></div>
        <div class="editorial-services" id="poles">''' + "".join(service_rows) + '''</div>
      </div>
    </section>
    <section class="agency-method" aria-labelledby="method-title"><div class="wrap"><div class="experience-heading motion-reveal"><div><p class="agency-kicker">Notre méthode</p><h2 id="method-title">Du besoin<br>à la mise en service.</h2></div></div><ol class="method-timeline"><li class="motion-reveal"><h3>Comprendre</h3><p>Un échange sur votre activité et vos contraintes.</p></li><li class="motion-reveal"><h3>Concevoir</h3><p>Un périmètre et un devis avant de commencer.</p></li><li class="motion-reveal"><h3>Construire</h3><p>Une solution testée, adaptée et documentée.</p></li><li class="motion-reveal"><h3>Accompagner</h3><p>Prise en main et suivi selon le contrat.</p></li></ol></div></section>
    <section class="agency-offers" id="offres" aria-labelledby="offres-title">
      <div class="wrap">
        <div class="agency-section-head motion-reveal"><div><p class="agency-kicker">Tarifs de départ</p><h2 id="offres-title">Un budget clair.<br>Dès le départ.</h2></div><p>Un devis adapté à votre besoin, avant chaque mission.</p></div>
        <div class="offer-lineup motion-reveal">
          <article><p>Audit sécurité &amp; RGPD</p><h3>Gratuit</h3><span>Diagnostic initial de votre site et plan d’action.</span><a href="devis.html?prestation=audit-securite-rgpd">Demander un audit ↗</a></article>
          <article><p>Site web professionnel</p><h3><small>Dès</small> 549 €</h3><span>Design sur mesure, mobile, formulaire et SEO technique de base.</span><a href="devis.html?prestation=site-vitrine">Estimer mon site ↗</a></article>
          <article><p>Maintenance PME</p><h3>89 €<small>/mois</small></h3><span>Surveillance, sauvegardes selon les accès et suivi mensuel.</span><a href="devis.html?prestation=maintenance-pme">Découvrir la maintenance ↗</a></article>
          <article><p>Maintenance associations</p><h3>90 €<small>/mois</small></h3><span>Maintenance, actualisation des contenus et visibilité locale.</span><a href="devis.html?prestation=maintenance-associations">Découvrir la maintenance ↗</a></article>
        </div>
        <a class="agency-text-link" href="prestations.html">Toutes les prestations et tarifs ↗</a>
      </div>
    </section>
    <section class="section agency-profiles" id="profils" aria-labelledby="profils-title">
      <div class="wrap"><div class="agency-section-head motion-reveal"><div><p class="agency-kicker">Pour qui ?</p><h2 id="profils-title">Votre activité.<br>Vos besoins.</h2></div><p>Sélectionnez votre secteur pour découvrir les services les plus pertinents.</p></div>
      ''' + profiles + '''</div>
    </section>
    <section class="agency-final" id="contact"><div class="wrap"><div><p class="agency-kicker">Un projet en tête ?</p><h2>Faisons avancer<br>votre entreprise.</h2><p>Décrivez votre besoin, nous définissons ensemble la meilleure solution.</p></div><div class="agency-actions"><a class="btn primary" href="contact.html">Prendre contact ↗</a><a class="agency-text-link" href="devis.html">Simuler un devis ↗</a></div></div></section>'''
