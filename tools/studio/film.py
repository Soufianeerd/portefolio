# Film et boucle d'accueil : vraies pages en défilement, téléphones avec barre d'état, aucune coordonnée visible
import cv2,json,subprocess as sp,numpy as np,sys
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
FF='/home/claude/f/node_modules/';T='/home/claude/bl/tex/'
S=[('tomsax','Artiste','Tom Sax','Site de saxophoniste','Recevoir des demandes de date.','Un répertoire clair et une demande en quelques clics.','Site en ligne'),
('lavaut','Lavage auto','Lavaut’Home','Lavage à domicile','Afficher le prix avant l’appel.','Le tarif selon la voiture, puis la réservation.','Proposition de refonte'),
('cct','Traiteur','Cuisine Création','Traiteur depuis 2006','Recevoir des demandes complètes.','Un devis guidé, étape par étape.','Proposition de refonte'),
('garage2a','Garage','Garage 2A','Deux centres auto','Réunir deux garages sur un site.','Services, carte grise et devis en ligne.','Site en ligne'),
('maddak','Restaurant','MADDAK','Restaurant à Nancy','Donner faim, puis faire venir.','Un site et un menu qui s’ouvre au QR code.','En ligne à Nancy'),
('maddakos','Restaurant','MADDAK OS','Gestion et service en salle','Suivre la salle, la cuisine et le bar.','La gestion sur ordinateur, la commande sur le téléphone du serveur.','En service à Nancy'),
('garage','Garage','Logiciel garage','Achat, vente et SAV','Savoir où en est chaque véhicule.','Stock, annonces, tâches et dépenses réunis.','Prototype'),
('chantier','Bâtiment','Logiciel chantier','Du prospect à la livraison','Suivre clients, chantiers et finances.','CRM, planning, documents et suivi des chantiers.','Prototype'),
('cabinet','Santé','Espace cabinet','Agenda, patients et relances','Tout centraliser, praticien par praticien.','Un tableau de bord par praticien.','Maquette, données fictives')]
W,H=1920,1080;LONG={'sweet':'lg/sweet-0.png','lavaut':'lg/lavaut.png','cct':'lg/cct.png','maddak':'lg/maddak.png'}
def couches():
    css=open('slides.html').read().split('<style>')[1].split('</style>')[0].replace('height:516px;object-fit:cover;object-position:top','height:516px;display:block')
    css+='.p b{position:absolute;left:50%;top:11px;width:68px;height:19px;margin-left:-34px;border-radius:20px;background:#000}.x .f{background:none}body.x{background:none}'
    h='<!doctype html><meta charset=utf-8><style>'+css+'</style>'
    for k,a,n,s,b,c,st in S:
        h+=f'<div class=f id={k}><div class=t><i>{a}</i><h1{" style=font-size:50px" if len(n)>10 and " " not in n else ""}>{n}</h1><small>{s}</small><hr><b>LE BESOIN</b><p>{b}</p><b>CE QUE J’AI FAIT</b><p>{c}</p><u>{st}</u></div><div class=w><s></s></div></div><div class=f style="background:none" id={k}-t><div class=p><img src="{T}p-{k}.png"><b></b></div></div>'
    open('film.html','w').write(h)
    open('film.cjs','w').write("const{chromium}=require('playwright');(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const p=await b.newPage({viewport:{width:1920,height:1080}});await p.goto('file:///home/claude/bl/film.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(500);const K="+json.dumps([s[0] for s in S])+";for(const k of K){await p.locator('#'+k).screenshot({path:'tex/f-'+k+'.png'});}await p.addStyleTag({content:'html,body{background:transparent!important}'});for(const k of K)await p.locator('#'+k+'-t').screenshot({path:'tex/f-'+k+'-t.png',omitBackground:true});await b.close()})()")
    sp.run(['node','film.cjs'],check=True,env={'NODE_PATH':'/opt/npm-tools/node_modules','PATH':'/usr/bin:/bin:/usr/local/bin:/opt/node22/bin','HOME':'/root'})
def charge(k,w):
    a=Image.open(LONG.get(k,f'tex/j-{k}.png')).convert('RGB')
    if k=='garage2a':a.paste(a.getpixel((940,31)),(828,20,934,45))
    a=a.resize((w,round(a.height*w/a.width)),Image.LANCZOS);return cv2.cvtColor(np.asarray(a),cv2.COLOR_RGB2BGR)
def doux(x):x=min(1,max(0,x));return x*x*x*(x*(6*x-15)+10)
def vue(a,h,x,course):
    """Fenêtre de hauteur h : page longue = défilement, écran seul = léger rapprochement."""
    w=a.shape[1]
    if a.shape[0]>h*1.4:
        y=min(course,a.shape[0]-h-2)*doux((x-.22)/.7);return cv2.warpAffine(a,np.float32([[1,0,0],[0,1,-y]]),(w,h),flags=cv2.INTER_LINEAR)
    return cv2.warpAffine(a,cv2.getRotationMatrix2D((w/2,h/2),0,1+.016*x),(w,h),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
if 'boucle' in sys.argv:
    O=['lavaut','maddakos','cct','garage','maddak','cabinet','sweet'];D=4.2;F=.45;fps=30;w,h=1600,1000
    A={k:charge(k,w) for k in O};B=sp.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1600x1000','-r','30','-i','-','-an','-vf','scale=1440:900','-c:v','libx264','-preset','slow','-crf','26','-pix_fmt','yuv420p','-movflags','+faststart','fond-d.mp4'],stdin=sp.PIPE)
    N=int(len(O)*D*fps)
    for n in range(N):
        t=n/fps;i=int(t/D);u=t-i*D;f=vue(A[O[i]],h,u/D,1500)
        if u>D-F:
            g=vue(A[O[(i+1)%len(O)]],h,0,1500);e=doux((u-(D-F))/F);f=cv2.addWeighted(f,1-e,g,e,0)
        if n==0:cv2.imwrite('/tmp/fond0.png',f)
        B.stdin.write(f.tobytes())
    B.stdin.close();B.wait();sys.exit()
couches()
X,Y,LW,LH=572,147,1279,800
coin=np.zeros((LH,LW),np.uint8);cv2.rectangle(coin,(0,0),(LW,LH-18),255,-1);cv2.rectangle(coin,(18,0),(LW-18,LH),255,-1)
for x in(18,LW-19):cv2.circle(coin,(x,LH-19),18,255,-1,cv2.LINE_AA)
P={}
for s in S:
    k=s[0];t=cv2.imread(f'tex/f-{k}-t.png',cv2.IMREAD_UNCHANGED);y0,x0=430,1530;z=t[y0:1080,x0:1920]
    P[k]=(cv2.imread(f'tex/f-{k}.png'),charge(k,LW),z[...,:3].astype(np.float32)*(z[...,3:].astype(np.float32)/255),1-z[...,3:].astype(np.float32)/255)
def plan(k,x):
    b,a,pc,pa=P[k];o=b.copy();v=vue(a,LH,x,1150);r=o[Y:Y+LH,X:X+LW];cv2.copyTo(v,coin,r)
    z=o[430:1080,1530:1920];o[430:1080,1530:1920]=(z*pa+pc).astype(np.uint8);return o
def suite(L,u):
    i=0
    while i<len(L)-1 and u>=L[i][1]:u-=L[i][1];i+=1
    f=plan(L[i][0],u/L[i][1])
    if i and u<.35:f=cv2.addWeighted(plan(L[i-1][0],1),1-u/.35,f,u/.35,0)
    return f
L1=[('tomsax',3.4),('lavaut',3.8),('cct',3.9)];L2=[('garage2a',3.1),('maddak',4.0)];L3=[('maddakos',1.95),('garage',1.9),('chantier',1.9),('cabinet',1.9)]
r=open('reel.py').read();exec(r[r.index("L=np.arange(256"):r.index("def enc(")])
c=cv2.VideoCapture('/tmp/s.mp4');A=sp.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1920x1080','-r','30','-i','-','-vf','scale=1920:1080','-c:v','libx264','-preset','slow','-crf','28','-pix_fmt','yuv420p','-movflags','+faststart','/tmp/muet.mp4'],stdin=sp.PIPE)
fin=cv2.imread('tex/fin.png');n=0;gel=None
while True:
    ok,f=c.read()
    if not ok:break
    t=n/30;n+=1
    if not any(a<=t<b for a,b in segs):continue
    if 16.9<=t<28.0:
        o=suite(L1,t-16.9)
        if t-16.9<.4:o=cv2.addWeighted(gel,1-(t-16.9)/.4,o,(t-16.9)/.4,0)
        dernier=o
    elif 31.9<=t<39.0:
        o=suite(L2,t-31.9)
        if t-31.9<.35:o=cv2.addWeighted(gel,1-(t-31.9)/.35,o,(t-31.9)/.35,0)
    elif 44.9<=t<52.55:o=suite(L3,t-44.9)
    else:
        o=f
        if t<4.9 or t>11.0:
            o=rec(f)
            if 28<=t<31.9:o=np.where(M0[...,None],f,o)
        if 28<=t<28.35:o=cv2.addWeighted(dernier,1-(t-28)/.35,o,(t-28)/.35,0)
        if t>68.2:o=cv2.addWeighted(o,max(0,1-(t-68.2)/.5),fin,min(1,(t-68.2)/.5),0)
        gel=o
    A.stdin.write(o.tobytes())
for _ in range(96):A.stdin.write(fin.tobytes())
A.stdin.close();A.wait()
