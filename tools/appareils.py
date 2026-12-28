"""Vraies photos d'appareils (sources et licences : data/photos.json), posées sur le décor du site.
« Avant » : la même photo, salie ou fissurée par retouche. Usage : appareils.py <dossier des photos>"""
import sys,json,math,random
import numpy as np
from PIL import Image,ImageFilter,ImageDraw,ImageEnhance,ImageChops
D=sys.argv[1]+'/';R=__file__.rsplit('/tools/',1)[0]+'/';W,H=1200,916
def decor():
    y,x=np.mgrid[0:H,0:W].astype(np.float32);k=np.clip((x*.7+y*.5)/(W*.7+H*.5),0,1)[...,None]
    a=np.array([236,237,250],np.float32)*(1-k)+np.array([205,204,236],np.float32)*k
    f=Image.new('L',(W,H),0);d=ImageDraw.Draw(f)
    for i in range(3):d.polygon([(i*430-260,H),(i*430-90,H),(i*430+520,0),(i*430+350,0)],fill=255)
    f=np.asarray(f.filter(ImageFilter.GaussianBlur(46)),np.float32)[...,None]/255
    return Image.fromarray(np.clip(a+f*15,0,255).astype('uint8')).convert('RGBA')
def detoure(im,seuil=247):
    """Fond blanc uni : on retire seulement le blanc relié aux bords."""
    if im.mode in('RGBA','LA') and im.getchannel('A').getextrema()[0]<250:return im.convert('RGBA')
    g=im.convert('RGB');m=g.convert('L').point(lambda v:255 if v>=seuil else 0);w,h=m.size
    p=Image.new('L',(w+2,h+2),255);p.paste(m,(1,1));ImageDraw.floodfill(p,(0,0),128);a=p.crop((1,1,w+1,h+1)).point(lambda v:0 if v==128 else 255)
    a=a.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8));o=g.convert('RGBA');o.putalpha(a);return o
def pose(im,larg=.84,haut=.80,cx=.5,cy=.5):
    im=im.crop(im.getchannel('A').getbbox());s=min(W*larg/im.width,H*haut/im.height);im=im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS)
    c=Image.new('RGBA',(W,H),(0,0,0,0));c.alpha_composite(im,(round(W*cx-im.width/2),round(H*cy-im.height/2)));return c
def decale(a,dx,dy):
    n=Image.new('L',a.size,0);n.paste(a,(dx,dy));return n
def ombre(c,sol=True):
    a=c.getchannel('A');o=Image.new('L',(W,H),0)
    for b,dx,dy,k in((34,26,34,.34),(9,8,10,.30)):o=ImageChops.lighter(o,decale(a,dx,dy).filter(ImageFilter.GaussianBlur(b)).point(lambda v,k=k:int(v*k)))
    s=Image.new('RGBA',(W,H),(38,32,84,0));s.putalpha(o);return s
def sale(c,g=5,force=1.):
    """Voile de poussière, grains et peluches, limités à l'appareil."""
    a=np.asarray(c.getchannel('A'),np.float32)/255;r=np.random.default_rng(g);n=np.zeros((H,W),np.float32)
    for s,k in((90,.5),(34,.3),(10,.2)):
        b=np.asarray(Image.fromarray((r.random((H//4,W//4))*255).astype('uint8')).resize((W,H)).filter(ImageFilter.GaussianBlur(s)),np.float32);b=(b-b.min())/(np.ptp(b)+1e-6);n+=b*k
    lum=np.asarray(c.convert('L'),np.float32)/255;v=np.clip(.26+.62*n,0,.8)*a*force
    x=np.asarray(c.convert('RGB'),np.float32);p=np.array([152,140,120],np.float32)*(0.62+.55*lum[...,None]);x=x*(1-v[...,None])+p*v[...,None]
    im=Image.fromarray(np.clip(x,0,255).astype('uint8')).convert('RGBA');e=Image.new('RGBA',(W*2,H*2),(0,0,0,0));d=ImageDraw.Draw(e);q=random.Random(g)
    for _ in range(5200):
        X,Y=q.randrange(W),q.randrange(H)
        if a[Y,X]<.9 or q.random()>.35+n[Y,X]:continue
        t=q.choice((1,1,2,2,3));k=q.randrange(150,226);d.ellipse((X*2-t,Y*2-t,X*2+t,Y*2+t*q.uniform(.6,1)),fill=(k,k-10,k-26,q.randrange(120,230)))
    for _ in range(150):
        X,Y=q.randrange(W),q.randrange(H)
        if a[Y,X]<.9:continue
        L=q.uniform(14,46);t=q.uniform(0,6.3);b=q.uniform(-1.6,1.6);d.line([(X*2+L*j/7*math.cos(t+b*j/7),Y*2+L*j/7*math.sin(t+b*j/7)) for j in range(8)],fill=(206,196,176,190),width=2)
    e=e.resize((W,H),Image.LANCZOS);im.alpha_composite(e);im.putalpha(c.getchannel('A'));return im
def coins(q,w,h):
    """Coefficients PIL pour poser une image w×h dans le quadrilatère q (hg, hd, bd, bg)."""
    A=[];B=[]
    for (X,Y),(u,v) in zip(q,((0,0),(w,0),(w,h),(0,h))):A+=[[X,Y,1,0,0,0,-u*X,-u*Y],[0,0,0,X,Y,1,-v*X,-v*Y]];B+=[u,v]
    return np.linalg.solve(np.array(A,float),np.array(B,float))
def ecran(c,q,img,opa=1.):
    """Affiche une image dans l'écran de l'appareil (coordonnées sur la toile finale)."""
    i=img.convert('RGBA');t=i.transform((W,H),Image.PERSPECTIVE,coins(q,*i.size),Image.BICUBIC);m=Image.new('L',(W*3,H*3),0);ImageDraw.Draw(m).polygon([(x*3,y*3) for x,y in q],fill=255);m=m.resize((W,H),Image.LANCZOS)
    t.putalpha(ImageChops.multiply(t.getchannel('A'),m.point(lambda v:int(v*opa))));o=c.copy();o.alpha_composite(t);return o
def sort(n,c):
    f=decor();f.alpha_composite(ombre(c));f.alpha_composite(c);i=f.convert('RGB');b=R+'assets/img/rep-'+n;i.save(b+'.webp',quality=82,method=6);i.save(b+'.avif',quality=60,speed=4);return i
MOCK={'iphone':('iPhone7Hand_2/portrait_black',(.0783582,.4125296,.4219858,.4723881)),'ipad':('iPadPro/landscape_black',(.0540541,.0704403,.8591195,.8923278)),'samsung':('galaxyTab4/portrait_black',(.0857287,.0568761,.8794567,.8300555)),'tv':('SamsungTV/portrait_black',(.0219619,.0132576,.9725379,.852123)),'ordinateur':('iMac/portrait_black',(.0505732,.0406945,.918611,.641942)),'portable':('MacbookPro/portrait_black',(.0671429,.1183775,.7640728,.8242857))}
T=D+'ecrans/'
def monte(n,img,larg,haut,cx=.5,cy=.5,fissure=None,rot=0,fonce=1.):
    """Appareil + image d'écran, puis fissure éventuelle sur toute la vitre."""
    f,(t,l,w,h)=MOCK[n];m=Image.open(D+'mock/'+f+'.png').convert('RGBA');W0,H0=m.size;b=(round(l*W0),round(t*H0),round((l+w)*W0),round((t+h)*H0))
    if img is not None:
        i=img.convert('RGB');k=max((b[2]-b[0])/i.width,(b[3]-b[1])/i.height);i=i.resize((math.ceil(i.width*k),math.ceil(i.height*k)),Image.LANCZOS);x=(i.width-(b[2]-b[0]))//2;y=(i.height-(b[3]-b[1]))//2;i=i.crop((x,y,x+b[2]-b[0],y+b[3]-b[1]))
        if fonce<1:i=ImageEnhance.Brightness(i).enhance(fonce)
        m.paste(i,b[:2])
    if fissure:
        z=Image.open(D+'fissure.png').convert('RGBA')
        if fissure=='paysage':z=z.rotate(90,expand=True)
        g=round((b[3]-b[1])*(.16 if n=='iphone' else .04));c=(b[0]-round(.04*(b[2]-b[0])),b[1]-g,b[2]+round(.04*(b[2]-b[0])),b[3]+g);z=z.resize((c[2]-c[0],c[3]-c[1]),Image.LANCZOS)
        q=Image.new('RGBA',m.size,(0,0,0,0));q.paste(z,c[:2]);q.alpha_composite(q);a=Image.new('L',m.size,0);ImageDraw.Draw(a).rounded_rectangle(c,round((c[2]-c[0])*.12),fill=255);q.putalpha(ImageChops.multiply(q.getchannel('A'),ImageChops.multiply(a,m.getchannel('A'))));m.alpha_composite(q)
    if rot:m=m.rotate(rot,Image.BICUBIC,expand=True)
    return pose(m,larg,haut,cx,cy)
def vignette(n,i):
    w,h=i.size;c=round(w*340/480);v=i.crop((0,(h-c)//2,w,(h-c)//2+c)).resize((480,340),Image.LANCZOS);b=R+'assets/img/rep-v-'+n;v.save(b+'.webp',quality=80,method=6);v.save(b+'.avif',quality=56,speed=4)
def blanc(m,x,y,cible=232):
    """Balance des blancs : la zone autour de (x,y), en fraction, devient un gris clair neutre."""
    m=m.convert('RGBA');W0,H0=m.size;b=np.asarray(m.crop((int(x*W0)-20,int(y*H0)-20,int(x*W0)+20,int(y*H0)+20)))[...,:3].mean((0,1));*c,a=m.split()
    return Image.merge('RGBA',[k.point([min(255,round(255*(1-(1-min(1,i/255*cible/v))**1.0))) if v<cible else i for i in range(256)]) for k,v in zip(c,b)]+[a])
def arrache(m,x=588,y=862,r=47):
    """Retire le joystick : la peau blanche autour, le puits vide et l'axe cassé."""
    k=4;R0=74;g=(R0*2*k,)*2;s=Image.new('RGBA',g,(0,0,0,0));d=ImageDraw.Draw(s);o=R0*k
    e=lambda a,c,dx=0,dy=0:d.ellipse((o-a*k+dx*k,o-a*k+dy*k,o+a*k+dx*k,o+a*k+dy*k),fill=c)
    e(58,(236,237,238,255));e(50,(186,188,192,255),0,-1);e(48,(214,216,219,255),0,2);e(43,(22,23,26,255));e(39,(9,10,12,255),0,3)
    d.arc((o-41*k,o-41*k,o+41*k,o+41*k),20,160,fill=(74,77,84,255),width=2*k)
    d.rounded_rectangle((o-13*k,o-11*k,o+13*k,o+15*k),5*k,fill=(52,55,62,255));e(8,(112,116,124,255),0,2);d.polygon([(o-6*k,o-3*k),(o+1*k,o-6*k),(o+7*k,o+1*k),(o+2*k,o+7*k),(o-5*k,o+5*k)],fill=(176,180,187,255))
    s=s.resize((R0*2,)*2,Image.LANCZOS);a=s.getchannel('A').filter(ImageFilter.GaussianBlur(1.6));s.putalpha(a)
    m=m.convert('RGBA');m.alpha_composite(s,(x-R0,y-R0));return m
if __name__=='__main__':
    import os
    E=lambda n:Image.open(T+n+'.png');P={}
    neuf,casse=E('neuf'),E('neuf')
    L={'iphone':(.62,1.02,.52,.56),'ipad':(.80,.80,.5,.5),'samsung':(.5,.86,.5,.5),'tv':(.86,.80,.5,.52),'portable':(.90,.80,.5,.5)}
    for n,(l,h,x,y) in L.items():
        pay=n in('ipad','portable');ok={'tv':E('tv-ok'),'portable':E('bureau'),'ipad':E('neuf-l')}.get(n,neuf);ko=E('tv-ko') if n=='tv' else None if n=='portable' else ok
        P[n]=(sort(n+'-ko',monte(n,ko,l,h,x,y,None if n in('tv','portable') else 'paysage' if pay else 'oui',fonce=.38 if n!='tv' else 1)),sort(n+'-ok',monte(n,ok,l,h,x,y)))
    # Tablette Samsung : batterie morte, puis changée.
    P['samsung']=(sort('samsung-ko',monte('samsung',E('bat0'),.5,.86)),sort('samsung-ok',monte('samsung',E('bat1'),.5,.86)))
    ph=lambda n:next((D+n+e for e in('.png','.jpg') if os.path.exists(D+n+e)),None)
    # PS5 branchée à une télévision : pas de signal, puis l'image revient.
    if ph('ps5'):
        def salon(e):
            c=monte('tv',E(e),.74,.8,.40,.47);c.alpha_composite(pose(Image.open(ph('ps5')).convert('RGBA'),.5,.74,.865,.56));return c
        P['ps5']=(sort('ps5-ko',salon('sig')),sort('ps5-ok',salon('jeu')))
    # Xbox : joystick gauche arraché, puis remplacé.
    if ph('xbox'):
        i=blanc(Image.open(ph('xbox')),.27,.6,214)
        def pres(m):
            # Gros plan sur la manette : l'appareil dépasse du cadre.
            s=round(1280*1.32);c=Image.new('RGBA',(W,H),(0,0,0,0));c.paste(m.resize((s,s),Image.LANCZOS),(W//2-round(690*1.32),H//2-round(930*1.32)+30));return c
        P['xbox']=(sort('xbox-ko',pres(arrache(i))),sort('xbox-ok',pres(i)))
    if ph('ps4'):c=pose(detoure(Image.open(ph('ps4'))),.9,.84);P['ps4']=(sort('ps4-ko',sale(c)),sort('ps4-ok',c))
    for n in P:n!='portable' and vignette(n,P[n][1])
    vignette('ordinateur',(lambda c:(lambda f:(f.alpha_composite(ombre(c)),f.alpha_composite(c),f.convert('RGB'))[2])(decor()))(monte('ordinateur',E('neuf-l'),.8,.92)));vignette('donnees',P['portable'][1])
    if 'ps5' in P and 'ps4' in P:
        c=pose(detoure(Image.open(D+'ps4.jpg')),.44,.6,.25,.6)
        for n,x,h in(('xbox',.62,.56),('ps5',.87,.69)):
            if n in P:c.alpha_composite(pose(blanc(Image.open(D+n+'.png'),.27,.6,214) if n=='xbox' else Image.open(D+n+'.png').convert('RGBA'),.6,h,x,.5))
        f=decor();f.alpha_composite(ombre(c));f.alpha_composite(c);vignette('consoles',f.convert('RGB'))
    print(sorted(P))