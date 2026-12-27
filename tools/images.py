#!/usr/bin/env python3
"""Convertit les rendus de studio en AVIF et WebP. Usage : images.py <dossier des rendus>
Les rendus viennent de tools/studio (Blender) et contiennent les vraies captures des projets."""
import sys,glob,os
from PIL import Image
S=sys.argv[1]+'/';O=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/assets/'
def e(i,n,w,q=(80,58)):
    if i.width!=w:i=i.resize((w,round(i.height*w/i.width)),Image.LANCZOS)
    i.save(O+n+'.webp',quality=q[0],method=5);i.save(O+n+'.avif',quality=q[1],speed=5)
for f in sorted(glob.glob(S+'*.png')):
    n=os.path.basename(f)[:-4];i=Image.open(f).convert('RGB')
    if n=='bureau-d':e(i,'img/bureau-d',2400,(80,60));e(i,'img/bureau-d-s',1440,(80,60))
    elif n=='bureau-m':e(i,'img/bureau-m',i.width)
    elif n[:2]=='t-' or n[:7]=='studio-':e(i,'img/'+n,i.width,(80,56))
    elif n[1:].isdigit():
        i.save(O+'suite/'+n+'.webp',quality=66,method=5)
        if n in('d043','m035'):e(i,'img/suite-'+n[0],i.width)
    else:e(i,'img/r-'+n,min(1204,i.width));e(i,'img/r-'+n+'-s',720)
