"""Crédits des photographies réellement utilisées, fichier original lié."""
from html import escape
from urllib.parse import quote
from pathlib import Path
import json

def city_credits():
    catalog=json.loads((Path(__file__).resolve().parents[1]/"data/city-photographs.json").read_text())
    for photos in catalog.values():
        for p in photos:
            license=p["license"]
            url="https://creativecommons.org/publicdomain/zero/1.0/" if license=="CC0" else "https://creativecommons.org/licenses/"+("by-sa/" if "BY-SA" in license else "by/")+license.split()[-1]+"/"
            yield (p["place"],p["source"],p["author"],license,url)

PHOTOS = list(city_credits()) + [
("Photographie d’illustration, espace de travail","Work space (Unsplash).jpg","NordWood Themes","CC0 1.0","https://creativecommons.org/publicdomain/zero/1.0/"),
("Photographie d’illustration, travail collaboratif","The break (Unsplash).jpg","Johan Mouchet","CC0 1.0","https://creativecommons.org/publicdomain/zero/1.0/"),
("Photographie d’illustration, développement","Laptop coding programs (Unsplash).jpg","Tirza van Dijk","CC0 1.0","https://creativecommons.org/publicdomain/zero/1.0/"),
("Photographie d’illustration, analyse","Analytics 2016-02-26 at 10.19.24 AM.jpg","Lalmch","CC0 1.0","https://creativecommons.org/publicdomain/zero/1.0/"),
("Photographie d’illustration, serveurs","Front of server racks at NERSC.jpg","Derrick Coetzee","CC0 1.0","https://creativecommons.org/publicdomain/zero/1.0/"),
("Photographie d’illustration, bureau informatique","An office table and computers (Unsplash).jpg","Patryk Sobczak","CC0 1.0","https://creativecommons.org/publicdomain/zero/1.0/"),
]
def credits():
    rows=[]
    for title,filename,author,license,url in PHOTOS:
        source="https://commons.wikimedia.org/wiki/File:"+quote(filename.replace(" ","_"))
        rows.append(f'<li><b>{escape(title)}</b>{escape(author)} — <a href="{source}">Photographie originale</a> · <a href="{url}">{license}</a>. Redimensionnée, compressée en WebP et recadrée à l’affichage.</li>')
    return '<section class="section"><div class="wrap"><div class="sec-head"><h1>Crédits photographiques</h1></div><p>Photographies authentiques issues de Wikimedia Commons. Les photographies d’illustration ne représentent pas nos locaux ni notre équipe. Les images adaptées restent sous leurs licences respectives.</p><ul class="profile-list">'+''.join(rows)+'</ul></div></section>'
