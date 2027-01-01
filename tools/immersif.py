#!/usr/bin/env python3
"""Patron « site immersif métier » : un fichier de configuration par commerce, une page générée.
Usage : python3 tools/immersif.py            (génère toutes les configurations de tools/immersif/)
        python3 tools/immersif.py barbier    (une seule)
Sortie : demos/<slug>/index.html et demos/<slug>/theme.css. Les images sont dans demos/<slug>/img/ (1.webp … 4.webp, et -m pour mobile).
Le CSS et le JS communs sont dans demos/_immersif/. Aucun envoi réseau : la CSP l’interdit."""
import html, json, os, sys

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
E = html.escape
CSP = ("default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; "
       "connect-src 'none'; form-action 'none'; base-uri 'none'; object-src 'none'")


def theme(t):
    disp = '"Serif Maison",Georgia,serif' if t['display'] == 'serif' else 'Hanken,system-ui,sans-serif'
    return (f":root{{--fond:{t['fond']};--fond2:{t['fond2']};--encre:{t['encre']};--doux:{t['doux']};"
            f"--accent:{t['accent']};--accent-txt:{t['accent_txt']};--display:{disp};"
            f"--display-poids:{400 if t['display'] == 'serif' else 800};--display-casse:{'none' if t['display'] == 'serif' else 'uppercase'}}}\n")


def page(c):
    s, f = c['slug'], c['fidelite']
    scenes = ''.join(
        f'<figure class="sc" data-i="{i}" data-point="{E(x.get("point","50% 55%"))}"><picture><source media="(max-width:700px)" srcset="img/{x["img"]}-m.webp">'
        f'<img src="img/{x["img"]}.webp" width="1600" height="1000" alt="{E(x["alt"])}"{" fetchpriority=\"high\"" if i == 0 else " loading=\"lazy\""}></picture>'
        f'<figcaption><span>{E(x["sur"])}</span><strong>{E(x["titre"])}</strong></figcaption></figure>'
        for i, x in enumerate(c['scenes']))
    produits = ''.join(f'<li><h3>{E(a)}</h3><p>{E(b)}</p></li>' for a, b in c['produits'])
    horaires = ''.join(f'<tr><th scope="row">{E(a)}</th><td>{E(b)}</td></tr>' for a, b in c['horaires'])
    tampons = ''.join(f'<i class="{"on" if k < f["tampons"] else ""}"></i>' for k in range(f['total']))
    qs = ''.join(
        f'<fieldset class="q" data-q="{k}"{"" if k == 0 else " hidden"}><legend>{E(q["q"])}</legend><div class="ch">'
        + ''.join(f'<button type="button" class="ch1">{E(x)}</button>' for x in q['choix'])
        + f'</div><p class="pas">Question {k + 1} sur {len(c["questions"])}</p></fieldset>'
        for k, q in enumerate(c['questions']))
    return f'''<!doctype html>
<html lang="fr"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="{CSP}">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>{E(c['titre'])}</title><meta name="description" content="{E(c['description'])}">
<link rel="icon" href="../../logo-sr.png"><link rel="stylesheet" href="../_immersif/immersif.css"><link rel="stylesheet" href="theme.css">
<script src="../_immersif/tot.js"></script><script src="../_immersif/immersif.js" defer></script>
</head><body class="m-{s}">
<div class="demo"><a href="../../realisations.html">← Réalisations</a><span>Démonstration · commerce fictif · photos Unsplash</span></div>
<header class="tete"><a class="nom" href="#haut">{E(c['nom'])}</a><nav aria-label="Sections"><a href="#produits">Produits</a><a href="#infos">Infos</a><a href="#fidelite">Fidélité</a></nav><a class="bt" href="#contact">{E(c['cta'])}</a></header>
<main id="haut">
<section class="trav" aria-label="Visite de {E(c['nom'])}"><div class="scene">{scenes}<p class="indice" aria-hidden="true">Faites défiler pour entrer</p></div></section>
<section class="bloc" id="produits"><h2>{E(c['produits_titre'])}</h2><ul class="prod">{produits}</ul></section>
<section class="bloc duo"><div><h2>{E(c['savoir_titre'])}</h2><p class="lead">{E(c['savoir'])}</p></div>
<div id="infos"><h2 class="h3">Infos pratiques</h2><table class="hor"><caption>Horaires fictifs, pour la démonstration</caption>{horaires}</table><p class="doux">{E(c['metier'])} à {E(c['ville'])} · adresse du vrai commerce ici</p></div></section>
<section class="bloc fid" id="fidelite"><div><h2>La carte de fidélité, dans le téléphone.</h2>
<p class="lead">Le client scanne le QR code au comptoir, la carte s’ajoute à Apple Wallet ou Google Wallet. Chaque passage ajoute un tampon.</p>
<ul class="pts"><li>Pas d’application à installer, pas de carte en carton perdue.</li><li>Un message quand un tampon s’ajoute ou qu’une récompense est prête.</li><li>Sur iPhone, la carte peut réapparaître sur l’écran verrouillé près de la boutique, si le client l’a autorisé.</li></ul>
<p class="bts"><button type="button" class="bt" disabled>Ajouter à Apple Wallet · démo</button><button type="button" class="bt bt2" disabled>Ajouter à Google Wallet · démo</button></p></div>
<div class="carte" aria-label="Exemple de carte de fidélité"><p class="c-nom">{E(c['nom'])}</p><p class="c-t">{E(f['carte'])}</p><div class="tp">{tampons}</div><p class="c-r">{E(f['regle'])}</p><p class="c-s">{f['tampons']} / {f['total']}</p></div>
</section>
<section class="bloc" id="contact"><h2>{E(c['cta'])}</h2><form class="qs" novalidate>{qs}<div class="fin" hidden><p class="lead">C’est noté.</p><p class="doux">Démonstration : rien n’est envoyé.</p><button type="button" class="bt bt2 reprendre">Recommencer</button></div></form></section>
</main>
<footer class="pied"><p>{E(c['nom'])} est un commerce fictif. Démonstration de site immersif réalisée par <a href="../../index.html">Soufiane El Rhadi</a>. Photos : Unsplash.</p></footer>
</body></html>
'''


def build(nom):
    c = json.load(open(os.path.join(R, 'tools/immersif', nom + '.json'), encoding='utf-8'))
    d = os.path.join(R, 'demos', c['slug'])
    for x in c['scenes']:
        assert os.path.exists(os.path.join(d, 'img', x['img'] + '.webp')), x['img']
    open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(page(c))
    open(os.path.join(d, 'theme.css'), 'w', encoding='utf-8').write(theme(c['theme']))
    print('ok', c['slug'])


if __name__ == '__main__':
    noms = sys.argv[1:] or sorted(f[:-5] for f in os.listdir(os.path.join(R, 'tools/immersif')) if f.endswith('.json'))
    for n in noms:
        build(n)
