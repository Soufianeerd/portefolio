/* Décor photographique local : pas de GPS, pas d'inférence de ville voisine, pas de requête d'image tierce. */
(function () {
  'use strict';
  var root=document.querySelector('[data-local-photo]');
  if(!root)return;
  var image=root.querySelector('#local-image'), label=root.querySelector('#photo-location'), credit=root.querySelector('#photo-credit'), select=root.querySelector('#city-choice'), status=root.querySelector('#city-status');
  var commons='https://commons.wikimedia.org/wiki/File:';
  var photos={
    neutral:{file:'desk',place:'Un espace de travail numérique',alt:'Mains sur un ordinateur portable dans un espace de travail lumineux',source:'Work_space_(Unsplash).jpg',author:'NordWood Themes',license:'CC0'},
    amsterdam:{file:'amsterdam',place:'Amsterdam · Maisons des canaux',alt:'Photographie réelle des façades et du canal à Amsterdam',source:'Amsterdam_houses_2017.jpg',author:'Linguaddict',license:'CC BY-SA 4.0'},
    paris:{file:'paris',place:'Paris · La tour Eiffel',alt:'Photographie réelle des toits de Paris et de la tour Eiffel',source:'Skyline_of_Paris_with_the_Eiffel_Tower_2.jpg',author:'DiscoA340',license:'CC BY-SA 4.0'},
    evry:{file:'evry',place:'Évry-Courcouronnes · Parc du Lac',alt:'Photographie réelle du parc du Lac à Courcouronnes',source:'Courcouronnes_Parc-Lac.JPG',author:'Cyrilb1881',license:'CC BY-SA 3.0'},
    metz:{file:'metz',place:'Metz · Temple Neuf et Moselle',alt:'Photographie réelle du Temple Neuf, de la Moselle et de la cathédrale Saint-Étienne à Metz',source:'Metz_-_View_of_Temple_Neuf,_Moselle_river_and_Cathédrale_Saint_Etienne_from_Moyen_Pont_(Q22690).jpg',author:'Pieter van Everdingen',license:'CC BY-SA 4.0'},
    nancy:{file:'nancy',place:'Nancy · Place Stanislas',alt:'Photographie réelle de la place Stanislas à Nancy et de son jardin éphémère',source:'Place-Stanislas.jpg',author:'Dimitri Destugues',license:'CC BY-SA 4.0'},
    strasbourg:{file:'strasbourg',place:'Strasbourg · Petite France',alt:'Photographie réelle des maisons et du canal de la Petite France à Strasbourg',source:'Petite_France_of_Strasbourg.jpg',author:'Bohyunlee',license:'CC BY-SA 4.0'},
    luxembourg:{file:'luxembourg',place:'Luxembourg · Vieille ville',alt:'Photographie réelle de la vieille ville de Luxembourg',source:'Luxembourg_City_Landscape_Cityscape_Panorama.jpg',author:'djedj',license:'CC0'}
  };
  var ids={'amsterdam-nl':'amsterdam','paris-fr':'paris','evry-fr':'evry','courcouronnes-fr':'evry','evry-courcouronnes-fr':'evry','metz-fr':'metz','nancy-fr':'nancy','strasbourg-fr':'strasbourg','luxembourg-lu':'luxembourg','luxembourg-city-lu':'luxembourg','luxembourg-ville-lu':'luxembourg'};
  var serial=0, automatic='neutral', autoStatus='Photographie d’illustration';
  function slug(val){return String(val||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');}
  function show(key,message){
    var p=photos[key]||photos.neutral, n=++serial;
    var src='assets/photographs/'+p.file+'.webp';
    status.textContent=message;
    if(image.getAttribute('src')===src)return;
    var pending=new Image();
    pending.onload=function(){
      if(n!==serial)return;
      image.classList.add('is-changing');
      window.requestAnimationFrame(function(){
        image.src=src;image.alt=p.alt;label.textContent=p.place;
        credit.href=commons+encodeURIComponent(p.source);credit.textContent=p.author+' · '+p.license+' ↗';
        window.requestAnimationFrame(function(){image.classList.remove('is-changing');});
      });
    };
    pending.onerror=function(){if(n===serial){if(key!=='neutral')show('neutral','Photo locale indisponible · illustration');}};
    pending.src=src;
  }
  select.addEventListener('change',function(){
    if(select.value==='auto')show(automatic,autoStatus);
    else show(select.value,select.value==='neutral'?'Photographie d’illustration':'Ville sélectionnée manuellement');
  });
  var params=new URLSearchParams(location.search), manual=params.get('ville');
  if(manual && Object.prototype.hasOwnProperty.call(photos,manual)){
    select.value=manual;show(manual,manual==='neutral'?'Photographie d’illustration':'Ville sélectionnée manuellement');
  }
  // Existing Netlify route uses rough IP-derived city. Only exact, verified catalogue matches.
  fetch('/api/contexte',{headers:{Accept:'application/json'},cache:'no-store',credentials:'same-origin'})
    .then(function(r){if(!r.ok)throw Error('Contexte non disponible');return r.json();})
    .then(function(ctx){
      var id=slug(ctx.cityId|| (ctx.city&&ctx.country?ctx.city+'-'+ctx.country:''));
      automatic=ids[id]||'neutral';
      autoStatus=automatic==='neutral'?'Pas de photographie vérifiée pour cette ville · choisissez une ville':'Ville approximative détectée';
      if(select.value==='auto')show(automatic,autoStatus);
    })
    .catch(function(){if(select.value==='auto')status.textContent='Choisissez une ville pour personnaliser la photographie';});
})();
