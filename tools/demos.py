#!/usr/bin/env python3
"""Prépare les démonstrations à essayer depuis le site : demos/{garage,chantier,cabinet}.
Usage : demos.py <garage.html> <osmose.html> <dossier cc_os_mvp>. Les sources sont les prototypes de Soufiane.
Tout reste dans le navigateur : la politique de sécurité de chaque page interdit tout envoi (connect-src, form-action)."""
import re,sys,os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/demos/'
G,O,C=sys.argv[1:4]
CSP='<meta http-equiv="Content-Security-Policy" content="default-src \'self\'; script-src \'self\' \'unsafe-inline\'; style-src \'self\' \'unsafe-inline\'; img-src \'self\' data: blob:; font-src \'self\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'"><meta name="robots" content="noindex">'
def rep(s,*P):
    for a,b in P:
        assert a in s,a[:70];s=s.replace(a,b)
    return s
BAR='<div class="retour"><a href="{h}">← {t}</a><span>Démonstration, données fictives</span></div>'
BCSS='.retour{display:flex;justify-content:space-between;align-items:center;gap:12px;background:#0f1a2e;color:#fff;padding:0 18px;min-height:46px;font:600 15px/1.3 Hanken,system-ui,sans-serif}.retour a{color:#fff;text-decoration:none;padding:12px 0;white-space:nowrap}.retour a:hover{text-decoration:underline}.retour span{font-weight:500;opacity:.85;text-align:right}@font-face{font-family:Hanken;src:url(../../assets/fonts/hanken.woff2) format("woff2");font-weight:100 900;font-display:swap}'
# ---------- Garage
s=open(G).read()
s=re.sub(r"@import url\([^;]*;[^;]*;[^;]*;[^)]*\);|@import url\('[^']*'\);",'',s)
s=rep(s,('<head>','<head>'+CSP),("'DM Sans',Inter,",'Hanken,'),('R-Occasion OS — Maquette de démonstration','Logiciel garage, démonstration'),('>R</span><span>R-OCCASION<small>OS • PILOTAGE</small>','>G</span><span>MON GARAGE<small>GESTION</small>'),('R-OCCASION / ESPACE DE GESTION','ESPACE DE GESTION'),('Bonjour Younes','Bonjour Alex'),('</style>',BCSS+'''
dialog{border:0;border-radius:18px;padding:26px;width:min(440px,92vw);background:var(--surface);color:var(--ink);box-shadow:0 34px 80px rgba(0,0,0,.3)}dialog::backdrop{background:rgba(12,22,32,.55)}dialog h2{margin:0 0 14px;font-size:22px}dialog label{display:block;font-weight:600;margin-bottom:12px}dialog input,dialog select{display:block;width:100%;margin-top:5px;padding:12px;font-size:16px;border:1px solid #8b959b;border-radius:9px;background:var(--surface);color:var(--ink)}.dact{display:flex;justify-content:flex-end;gap:10px;margin-top:18px}.dact button{min-height:44px;padding:0 18px;border-radius:9px;border:1px solid var(--line);background:none;color:inherit;font-weight:700}.dact .ok{background:var(--accent);color:#fff;border-color:var(--accent)}
.mot{position:fixed;left:50%;bottom:24px;translate:-50% 13px;opacity:0;pointer-events:none;background:#0f1a2e;color:#fff;border-radius:99px;padding:13px 22px;font-size:15px;transition:translate .25s,opacity .2s;z-index:50;max-width:92vw}.mot.on{translate:-50% 0;opacity:1}.toolbar .search span:last-child{display:none}#vehicleRows tr{cursor:pointer}@media(max-width:720px){.mot{bottom:92px}.cardhead,.viewheader,.filterrow{flex-wrap:wrap!important}}@media(max-width:380px){.split{grid-template-columns:1fr!important}}:root:not(.dark){--muted:#56616a}.eyebrow{color:#56616a!important}.sidehead{color:#9fb0ba!important}</style>'''))
s=re.sub(r'<body([^>]*)>',lambda m:f'<body{m[1]}>'+BAR.format(h='../../realisations.html',t='Réalisations'),s,count=1)
s=re.sub(r'>Y</span>|>Y</div>|>Y</b>',lambda m:m[0].replace('Y','A'),s);s=s.replace('Younes','Alex')
s=s.replace("PROTOTYPE D'INTERFACE — valeurs fictives, aucun lien réel avec Seven ou les plateformes.",'Essayez : ajoutez un véhicule, une mission ou une dépense. Rien n’est enregistré.')
s=s.replace('Site r-occasion.fr','Site du garage').replace('Seven / multidiffuseur','Logiciel de diffusion').replace('Seven — gestion VO','Logiciel de vente').replace(' établies dans Seven','').replace('Exemples de palettes','Palettes').replace('r-occasion-exemple.csv','garage-exemple.csv')
s=re.sub(r'© R-Occasion OS — [^<]*','Démonstration. Toutes les données sont fictives.',s)
s=re.sub(r"alert\('Maquette : fichier sélectionné[^)]*\)","dit('Fichier choisi. Rien n’est envoyé.')",s)
s=re.sub(r"alert\('Maquette : préparation de l’annonce[^)]*\)","saisir('annonce')",s)
s=re.sub(r"alert\('Maquette : formulaire de création de mission[^)]*\)","saisir('mission')",s)
s=re.sub(r"alert\('Maquette : formulaire de saisie de dépense[^)]*\)","saisir('depense')",s)
s=re.sub(r"function demoAddVehicle\(\)\{alert\(.*?\)\}\n","function demoAddVehicle(){saisir('vehicule')}\n",s,flags=re.S)
s=rep(s,('</script></body>','''
const ech=t=>{const d=document.createElement('i');d.textContent=t;return d.innerHTML};
const mot=document.createElement('div');mot.className='mot';mot.setAttribute('role','status');document.body.append(mot);let mt;
function dit(t){mot.textContent=t;mot.classList.add('on');clearTimeout(mt);mt=setTimeout(()=>mot.classList.remove('on'),2600)}
const F={vehicule:['Nouveau véhicule',[['Modèle','Peugeot 208'],['Immatriculation','HB-482-KT'],['Prix affiché','11 900 €']]],mission:['Nouvelle mission',[['Mission','Laver et photographier la 208'],['Pour qui','Gestionnaire'],['Échéance','Demain']]],depense:['Nouvelle dépense',[['Dépense','Plaquettes, Peugeot 208'],['Montant','85 €']]],annonce:['Préparer une annonce',[['Véhicule','Toyota Yaris Hybride'],['Prix affiché','14 490 €']]]};
const dlg=document.createElement('dialog');document.body.append(dlg);
function saisir(k){const [t,c]=F[k];dlg.innerHTML='<form method="dialog"><h2>'+t+'</h2>'+c.map(([l,v])=>'<label>'+l+'<input value="'+v+'"></label>').join('')+'<div class="dact"><button value="">Annuler</button><button class="ok" value="ok">Ajouter</button></div></form>';dlg.returnValue='';dlg.showModal();
dlg.onclose=()=>{if(dlg.returnValue!=='ok')return;const v=[...dlg.querySelectorAll('input')].map(i=>ech(i.value));
if(k==='vehicule'){document.getElementById('vehicleRows').insertAdjacentHTML('afterbegin','<tr><td class="primary">'+v[0]+'<span class="secondary">Ajouté à l’instant</span></td><td>'+v[1]+'</td><td><span class="pill neutral">À valider</span></td><td>0</td><td>'+v[2]+'</td><td>Voir dossier ›</td></tr>');showView('vehicles')}
else{const id={mission:'tasks',depense:'finances',annonce:'ads'}[k],z=document.querySelector('#'+id+' .minirow');z.insertAdjacentHTML('beforebegin','<div class="minirow"><div><b>'+v[0]+'</b><div class="muted tiny">'+(k==='mission'?v[1]+' • '+v[2]:'Ajouté à l’instant')+'</div></div>'+(k==='depense'?'<span>'+v[1]+'</span>':'<span class="pill neutral">'+(k==='mission'?'À faire':'Brouillon, '+v[1])+'</span>')+'</div>')}
dit('Ajouté. Tout est effacé quand vous quittez la page.')}}
const E=['En préparation','En ligne','Vendu','SAV'];
document.getElementById('vehicleRows').addEventListener('click',e=>{const p=e.target.closest('tr').querySelector('.pill'),i=E.indexOf(p.textContent),n=E[(i+1)%E.length];p.textContent=n;p.className='pill '+(n==='En ligne'||n==='Vendu'?'success':'warning');dit('Étape : '+n)});
document.querySelectorAll('#vehicles .chipbutton').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('#vehicles .chipbutton').forEach(x=>x.classList.toggle('on',x===b));const t=b.textContent.replace(/ \\(.*|s$/g,'').toLowerCase();document.querySelectorAll('#vehicleRows tr').forEach(r=>r.style.display=t==='tou'||t==='tous'||r.querySelector('.pill').textContent.toLowerCase().includes(t.replace('en préparation','préparation'))?'':'none')}));
document.querySelectorAll('.btn:not([onclick]):not([data-view]):not([id])').forEach(b=>b.addEventListener('click',()=>dit('Cette partie s’ouvre dans la version livrée.')));
</script></body>'''))
assert not re.search('occasion|younes|seven|alert\\(',s,re.I),re.findall('.{20}(?:occasion|younes|seven|alert\\().{20}',s,re.I)
open(R+'garage/index.html','w').write(s)
# ---------- Chantier
v=open(C+'/v2-view.js').read();a=open(C+'/v2-app.js').read();c=open(C+'/v2.css').read()
v=re.sub(r'<img[^>]*conseilsetconstruction[^>]*>','<strong class="nom">Mon chantier</strong>',v)
v=re.sub(r'C&(amp;)?C · CONSEILS & CONSTRUCTION|C&C · CONSEILS &amp; CONSTRUCTION','ESPACE DE GESTION',v)
for x,y in(('C&C COPILOT','ASSISTANT'),('BIENVENUE DANS C&C OS','BIENVENUE'),("à l'espace C&C","à l'espace de gestion"),('repris par C&C','repris par votre équipe'),('<li>C&C reprend','<li>Votre équipe reprend'),('Jordan','Alex'),('>JA<','>AL<')):v=v.replace(x,y)
v=re.sub('C&(amp;)?C( OS)?','Mon chantier',v);a=a.replace('"C&C"','"Mon chantier"').replace('Prototype C&C OS — document de démonstration','Document de démonstration').replace('C&C OS','Mon chantier').replace('CC-${','chantier-${').replace('cc-crm','prospects').replace('cc-documents','documents')
v=re.sub(r'<div class="ribbon">.*?</div>','<a class="ribbon" href="../../realisations.html">← Réalisations · Données fictives</a>',v);assert 'realisations.html' in v
c=c.replace('content:"C&C"','content:none')+BCSS.split('@font-face')[0][:0]+'''
@font-face{font-family:Hanken;src:url(../../assets/fonts/hanken.woff2) format("woff2");font-weight:100 900;font-display:swap}
body{font-family:Hanken,system-ui,sans-serif!important}:root{--muted:#5a6469!important}.card .eyebrow,.top .eyebrow{color:#5a6469!important}.warn{color:#8a5a1c!important}.nom{font-size:21px;letter-spacing:-.02em}.ribbon{text-decoration:none;background:#0f1a2e!important;color:#fff!important;font-size:11px!important;letter-spacing:0!important}
.drawer:not(.open),.copilot:not(.open){box-shadow:none!important;visibility:hidden}@media(min-width:761px){html{zoom:1.22}}
@media(max-width:760px){html{zoom:1.3;overflow-x:clip}body{overflow-x:clip}.nav{max-width:100%}.modal,.welcome-card,#welcome>div{width:auto!important;max-width:calc(100vw/1.3 - 24px)!important;padding:22px!important;box-sizing:border-box}#welcome h2,#welcome h1{font-size:25px!important}:root{--sidebar:0px!important}.side{position:static!important;width:auto!important;padding:14px 14px 0!important;display:block!important}.brand{border:0!important;padding:26px 0 10px!important}.brand>span,.nav-label,.side-bottom,.tour-side,.profile{display:none!important}.nav{flex-direction:row!important;overflow-x:auto;gap:6px!important;padding-bottom:12px;scrollbar-width:none}.nav-btn,.nav-btn:not(.active){font-size:11.5px!important;white-space:nowrap;flex:none;min-height:34px;padding:6px 11px!important}.nav-btn i{display:none!important}.nav-btn.active{background:var(--gold)!important;color:#10181e!important}
.main{margin-left:0!important}.top{position:static!important;padding:14px!important;min-height:0!important;flex-wrap:wrap}.page{padding:14px!important}.kpis{grid-template-columns:1fr 1fr!important}.ribbon{left:0;right:0;border-radius:0!important;text-align:center;position:absolute!important;padding:7px!important}.actions button{grid-template-columns:52px 1fr 14px}.kanban{grid-template-columns:repeat(5,200px)!important}.crm-kpis{grid-template-columns:1fr 1fr!important}.project-row{min-width:460px}.card:has(.project-row),.card:has(.doc-row){overflow-x:auto}.doc-row{min-width:430px}}
'''
for n,t in(('v2-view.js',v),('v2-app.js',a),('v2.css',c)):
    assert not re.search(r'C&C|C&amp;C|conseilsetconstruction|Jordan',t),(n,re.findall(r'.{20}C&(?:amp;)?C.{20}',t));open(R+'chantier/'+n,'w').write(t)
open(R+'chantier/index.html','w').write('<!doctype html><html lang="fr"><head><meta charset="utf-8">'+CSP+'<meta name="viewport" content="width=device-width,initial-scale=1"><title>Logiciel chantier, démonstration</title><link rel="stylesheet" href="v2.css"></head><body><div id="app"></div><script src="jspdf.umd.min.js"></script><script src="v2-view.js"></script><script src="v2-app.js"></script></body></html>')
# ---------- Cabinet dentaire : les deux interfaces, sans aucun montant ni chiffre d'activité
s=open(O).read()
s=re.sub(r'<link[^>]*fonts\.g[^>]*>\n?','',s)
s=rep(s,('<head>','<head>'+CSP),('<style>','<style>@font-face{font-family:"DM Serif Display";src:url(dm-serif-display-latin-400-normal.woff2)}@font-face{font-family:"DM Serif Display";font-style:italic;src:url(dm-serif-display-latin-400-italic.woff2)}@font-face{font-family:Inter;font-weight:100 900;src:url(inter-latin-wght-normal.woff2)}.meta-tabs a{color:inherit;text-decoration:none;display:inline-flex;align-items:center;padding:6px 12px;font-size:13px;font-weight:600}#drawer:not(.on){box-shadow:none!important}'),
('class="meta-tabs" role="tablist"','class="meta-tabs"'),('</style>','.kpis{grid-template-columns:repeat(auto-fit,minmax(min(150px,100%),1fr))!important}.info-grid{grid-template-columns:repeat(auto-fit,minmax(min(250px,100%),1fr))!important}.urg b{color:#ecd08a!important}</style>'),
('<span class="tag">Maquette</span>','<a href="../../realisations/osmose-dentaire.html" style="color:#fff;text-decoration:none;font-weight:600;white-space:nowrap">← Retour</a>'),
('<span>Proposition de refonte — Osmose Dentaire, Créhange · non publiée · données patients fictives</span>','<span>Proposition de refonte. Patients fictifs.</span>'),
('<button data-v="audit">1 · Audit</button>','<a href="../../realisations/osmose-dentaire.html#audit">Audit</a>'),('2 · Nouveau site','Le site'),('3 · Espace praticien','Espace praticien'),
(", votre agenda et vos chiffres.",' et votre agenda.'),(', son agenda et ses chiffres.',' et son agenda.'),
("['perf','Activité par praticien'],",''))
s=re.sub(r'<section id="audit" class="view">.*?</section>\s*(?=<!--|<div id="site")','',s,flags=re.S);assert 'id="audit"' not in s
s=re.sub(r'\s*<div class="kpi"><span>Honoraires ce mois</span>.*?</div>','',s,count=1,flags=re.S)
s=re.sub(r'\$\{eur\(devAmt\)\} · acceptation \$\{acc\} %','à relancer',s)
s=re.sub(r'<div class="card"><h3>Honoraires, 6 derniers mois</h3>.*?</div></div>\n','',s,count=1,flags=re.S)
s=s.replace('${prog(p)} % · ${eur(done)} / ${eur(tot)}','${prog(p)} %').replace("<span class=\"amt\">${s.a?eur(s.a):'—'}</span>",'')
s=re.sub(r'function vPerf\(\)\{.*?\n\}\n','',s,count=1,flags=re.S).replace('perf:vPerf,','')
s=re.sub(r'const CA=\{[^\n]*\n',"const CA=new Proxy({},{get:()=>[0,0,0,0,0,0],set:()=>true});\n",s)
s=rep(s,("const $=s=>document.querySelector(s);","if(location.hash==='#praticien')setTimeout(()=>document.querySelector('[data-v=app]').click());\nconst $=s=>document.querySelector(s);"))
print('restes eur :',len(re.findall(r'eur\(',s)),re.findall(r'.{30}(?:Honoraires|honoraires|CA\[).{40}',s)[:9])
open(R+'cabinet/index.html','w').write(s)
