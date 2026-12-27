# Écrans de téléphone : la page commence sous la barre d'état (59 pt), l'encoche ne couvre plus rien
from PIL import Image,ImageDraw,ImageFont
import numpy as np,sys
Image.MAX_IMAGE_PIXELS=None
W,H,B=1170,2506,177
SRC=dict(lavaut='lg/lavaut-m.png',cct='lg/cct-m.png',sweet='lg/sweet-m.png',chantier='lg/chantier-m.png')
F=ImageFont.truetype('/home/claude/gh/portefolio/assets/fonts/hanken.ttf',50) if 0 else None
def police(t):
    from fontTools.ttLib import TTFont
    import os
    if not os.path.exists('/tmp/hk.ttf'):
        f=TTFont('/home/claude/gh/portefolio/assets/fonts/hanken.woff2');f.flavor=None;f.save('/tmp/hk.ttf')
    p=ImageFont.truetype('/tmp/hk.ttf',t)
    try:p.set_variation_by_axes([680])
    except Exception:pass
    return p
def page(k):
    a=Image.open(SRC.get(k,f'tex/j-{k}-m.png')).convert('RGB');a=a.resize((W,round(a.height*W/a.width)),Image.LANCZOS) if a.width!=W else a
    if k=='chantier':a=a.crop((0,96,W,a.height)) # ruban de démonstration
    if k=='cabinet': # place vide de l'avatar
        z=a.crop((170,0,800,165));f=a.getpixel((30,8));a.paste(f,(0,0,800,165));a.paste(z,(38,0))
    return a
def barre(c):
    b=Image.new('RGB',(W,B),c);d=ImageDraw.Draw(b);n=sum(c)*1.0/3;v=(255,255,255) if (c[0]*.3+c[1]*.59+c[2]*.11)<140 else (15,18,24)
    d.text((168,92),'9:41',font=police(52),fill=v,anchor='mm')
    x,y=W-262,92
    for i in range(4):d.rounded_rectangle((x+i*15,y+17-12-i*8,x+i*15+9,y+17),3,fill=v)
    for r,w in((30,7),(19,7)):d.arc((x+97-r,y+14-r,x+97+r,y+14+r),225,315,fill=v,width=w)
    d.ellipse((x+91,y+7,x+103,y+19),fill=v)
    d.rounded_rectangle((x+144,y-17,x+206,y+17),10,outline=tuple((p+q)//2 for p,q in zip(v,c)),width=4);d.rounded_rectangle((x+151,y-10,x+199,y+10),5,fill=v);d.rounded_rectangle((x+210,y-6,x+214,y+6),2,fill=v)
    return b,v
def ecran(k,dy=0,p=None):
    p=p or page(k);l=np.asarray(p.crop((0,0,W,6))).reshape(-1,3);c=tuple(int(q) for q in np.median(l,0))
    o=Image.new('RGB',(W,H),c);o.paste(p.crop((0,dy,W,dy+H-B)),(0,B));b,v=barre(c);o.paste(b,(0,0))
    ImageDraw.Draw(o).rounded_rectangle((W/2-205,H-37,W/2+205,H-22),8,fill=v if 0 else (128,130,136));return o
if __name__=='__main__':
    K='lavaut cct sweet maddak chantier cabinet garage maddakos tomsax saulxures garage2a tanti monservice'.split();O=Image.new('RGB',(1950,560),'gray')
    for i,k in enumerate(K):
        e=ecran(k);e.save(f'tex/p-{k}.png');O.paste(e.resize((147,315)),(i%13*149,0));O.paste(e.crop((0,0,W,900)).resize((147*2,226)),((i-3)*298,325)) if 3<=i<9 else 0
    O.save('/home/claude/s.jpg',quality=90)
