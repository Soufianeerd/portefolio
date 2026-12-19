"""Composition éditoriale de l'accueil, partagée par le générateur et les pages statiques."""
import re

HERO = '''<section class="cinema-hero" aria-labelledby="hero-title">
  <img class="cinema-image" src="assets/studio-hero.webp" alt="" width="1536" height="1024" fetchpriority="high">
  <div class="cinema-shade"></div>
  <div class="wrap cinema-inner">
    <p class="cinema-kicker"><span></span> Studio d’ingénierie numérique · Grand Est &amp; Luxembourg</p>
    <h1 id="hero-title">Le numérique.<br>Conçu pour<br><em>aller plus loin.</em></h1>
    <p class="cinema-lede">Sites web, logiciels métier et intelligence artificielle.<br>De l’idée à un système qui fonctionne, vraiment.</p>
    <div class="cinema-actions"><a class="btn primary" href="devis.html">Parlons de votre projet <span aria-hidden="true">↗</span></a><a class="cinema-link" href="#realisations-home">Voir nos réalisations <span aria-hidden="true">↓</span></a></div>
    <div class="cinema-bottom"><span>Design · Développement · Automatisation</span><a href="#realisations-home" aria-label="Défiler vers les réalisations">↓</a></div>
  </div>
</section>'''

def editorialize_home(source):
    pattern = r'<section class="hero-world" data-living-world.*?</section>'
    match = re.search(pattern, source, re.S)
    if not match:
        raise ValueError("Living World introuvable")
    old = match.group()
    world = old[:old.index('<div class="hero-content">')] + '''<div class="hero-content">
          <p class="eyebrow">Laboratoire interactif</p>
          <h2 id="living-title" class="display">Le web, en mouvement.</h2>
          <p class="lede">Explorez une scène interactive qui s’adapte à la ville, à la lumière et à la météo.</p>
        </div></div></section>'''
    world = world.replace('class="hero-world"', 'class="hero-world living-editorial"').replace('aria-labelledby="hero-title"', 'aria-labelledby="living-title"')
    rest = source[match.end():]
    sections = list(re.finditer(r'<section class="section".*?</section>', rest, re.S))
    if len(sections) != 6:
        raise ValueError("Sections d’accueil inattendues")
    profiles, poles, projects, offers, method, cta = [m.group() for m in sections]
    projects = projects.replace('Preuves réelles', 'Projets sélectionnés').replace('Réalisations &amp; produits existants.', 'Le travail, en images.').replace('Captures réelles des projets publics et démonstrations sur données fictives. Aucun faux témoignage ni capture inventée.', 'Des sites aux logiciels métier : explorez nos projets publics et démonstrations interactives.')
    projects = re.sub(r'<a class="btn secondary" href="previews/directions.html">.*?</a>', '', projects)
    # First featured project stays first; move interactive products forward.
    cards = re.findall(r'<article class="project-card.*?</article>', projects, re.S)
    if len(cards) == 6:
        projects = projects.replace(cards[0] + projects[projects.index(cards[0])+len(cards[0]):projects.index(cards[-1])+len(cards[-1])], '\n'.join(cards[i] for i in [0,3,4,2,1,5]))
    poles = poles.replace("Architecture d'entreprise", "Expertises").replace("Huit pôles complémentaires, zéro promesse floue.", "Tout ce qu’il faut pour avancer.").replace("Chaque pôle indique clairement son niveau de disponibilité actuel : prestation immédiatement mobilisable, sur demande ou sous convention.", "Huit expertises complémentaires, un seul interlocuteur.")
    offers = offers.replace('Prestations autorisées &amp; cadrage clair.', 'Des offres concrètes.').replace('Transparence', 'Prestations')
    method = method.replace("Quatre étapes lisibles du diagnostic à l'exploitation.", "De l’idée à la mise en service.")
    profiles = profiles.replace("Une réponse concrète selon votre structure.", "Votre métier, notre point de départ.")
    return source[:match.start()] + HERO + '\n' + '\n'.join([projects, profiles, poles, offers, method, world, cta]) + rest[sections[-1].end():]
