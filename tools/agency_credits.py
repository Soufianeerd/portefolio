"""Crédits des photographies réellement utilisées, fichier original lié."""
from html import escape
from urllib.parse import quote

PHOTOS = [
("Amsterdam, maisons des canaux","Amsterdam houses 2017.jpg","Linguaddict","CC BY-SA 4.0","https://creativecommons.org/licenses/by-sa/4.0/"),
("Paris, tour Eiffel","Skyline of Paris with the Eiffel Tower 2.jpg","DiscoA340","CC BY-SA 4.0","https://creativecommons.org/licenses/by-sa/4.0/"),
("Metz, Temple Neuf et Moselle","Metz - View of Temple Neuf, Moselle river and Cathédrale Saint Etienne from Moyen Pont (Q22690).jpg","Pieter van Everdingen","CC BY-SA 4.0","https://creativecommons.org/licenses/by-sa/4.0/"),
("Nancy, place Stanislas","Place-Stanislas.jpg","Dimitri Destugues","CC BY-SA 4.0","https://creativecommons.org/licenses/by-sa/4.0/"),
("Strasbourg, Petite France","Petite France of Strasbourg.jpg","Bohyunlee","CC BY-SA 4.0","https://creativecommons.org/licenses/by-sa/4.0/"),
("Luxembourg, vieille ville","Luxembourg City Landscape Cityscape Panorama.jpg","djedj","CC0 1.0","https://creativecommons.org/publicdomain/zero/1.0/"),
("Évry-Courcouronnes, parc du Lac","Courcouronnes Parc-Lac.JPG","Cyrilb1881","CC BY-SA 3.0","https://creativecommons.org/licenses/by-sa/3.0/"),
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
