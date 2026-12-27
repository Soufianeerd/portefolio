import sys;sys.path.insert(0,'/home/claude/bl')
from lib import *
from PIL import Image
def ratio(t):
    w,h=Image.open(T+t+'.png').size;return h/w
def cart(t,w,r=.018,e=.012,loc=(0,0,0),rot=(0,0,0)):
    o=carte(w,w*ratio(t),r,e,face=mat(tex=t,r=.5),side=mat('#f4f6f9',.5),b=.0025);return grp([o],loc,rot)
def fond(c,var=.0,courbe=True):
    m=mat(c,.85,bump=.1,scale=220,var=var);P=[(-2.2,0)]+[(.55+.55*math.sin(a),.55-.55*math.cos(a)) for a in[i*math.pi/2/20 for i in range(21)]]+[(1.1,4)]
    v=[];f=[]
    for y,z in P:v+=[(-6,y,z),(6,y,z)]
    for i in range(len(P)-1):f.append((2*i,2*i+1,2*i+3,2*i+2))
    return obj(v,f,[m])
def jour(c=(0,0,0),k=3.7,feu=2,rot=(48,0,-42),w=.62):
    world((.82,.89,1),w);s=soleil(rot,k,1.1);gobo(s,c,3,1.3,1.4,3,2,.04,feuilles=feu)
def socle(x,y,w,d,h,c='#f2f4f7'):
    o=carte(w,d,.02,h,face=mat(c,.8,bump=.12,scale=200),side=mat(c,.8,bump=.12,scale=200),b=.004);o.location=(x,y,0);return o
def tuile(t,loc,rot,w=.13):
    o=carte(w,w,w*.24,.022,face=mat(tex='l-'+t,r=.35,coat=.4),side=mat('#ffffff',.35,coat=.4),b=.004);return grp([o],loc,rot)
P={'maddakos':('#8fc6bf',0),'garage':('#9db9ea',0),'chantier':('#dccaa6',0),'cabinet':('#c5bfef',0),'gazela':('#e8c9ae',0),'recrutement':('#b9cdf2',0),'sante':('#bfe0cf',0),'bureau':('#cfd5e6',0),'terrain':('#c9d9ea',0),'lavaut':('#8fc0ee',0),'cct':('#d8c09a',0),'sweet':('#f2b8c9',0),'monservice':('#a9bdf0',0),'maddak':('#9cc4ae',0),'tanti':('#e9a196',0),'saulxures':('#c9cdbb',0),'garage2a':('#cfd6df',0),'tomsax':('#b8a58c',0),'sfpauto':('#a9b8cc',0),'iapsal':('#b7b4ec',0)}
def projet(n):
    c,t=P[n];fond(c);tx='j-'+n
    grp(portable(tx,112),(-.035 if t else 0,.06,0),(0,0,-13 if t else -9))
    if t:
        tt='p-'+n
        grp(telephone(tt),(.165,-.085,.0735),(78,0,13));q=carte(.05,.045,.008,.012,face=ALU(),side=ALU());q.location=(.165,-.08,0)
    jour((0,.1,.1),k=3.9,feu=2);cam((.0,-1.02,.40),(.012,.045,.098),76,fstop=5.6)
def site():
    fond('#dfe9f7');grp(portable('j-saulxures',110),(0,.05,0),(0,0,-13));jour((0,.1,.1));cam((0,-1.02,.40),(.02,.05,.10),62,fstop=5.6)
def dev():
    fond('#d6e2f5');grp(portable('j-chantier',112),(0,.04,0),(0,0,14));jour((0,.1,.1));cam((0,-1.0,.42),(0,.05,.10),66,fstop=5.6)
def ia():
    fond('#e3e6f6');socle(0,.12,.62,.3,.05);cart('ia',.5,loc=(0,.12,.05+.5*ratio('ia')/2+.0),rot=(82,0,0))
    for t,x,r in(('chatgpt',-.2,12),('claude',0,-4),('gemini',.2,-14)):tuile(t,(x,-.13,.066),(78,0,r))
    jour((0,.1,.15));cam((.12,-1.45,.42),(0,.05,.125),62,fstop=5.6)
def auto():
    fond('#dce8f4')
    for t,w,x,y,r in(('mail',.42,-.2,.21,7),('fiche',.36,.17,.05,-6),('devis',.40,-.16,-.1,4)):cart(t,w,loc=(x,y,.004),rot=(0,0,r))
    tube([(-.36,.21,.004),(-.05,.17,.004),(.17,.05,.004),(.03,-.05,.004),(-.18,-.1,.004),(-.3,-.24,.004)],.0035,mat('#1f63e0',.3,coat=.5));jour((0,0,0));cam((0,-.85,1.0),(0,.03,0),60)
def seo():
    fond('#e6ebf1');socle(-.02,.16,.8,.2,.12);cart('recherche',.66,r=.043,loc=(-.02,.16,.12+.66*ratio('recherche')/2),rot=(86,0,0));cart('resultat',.44,loc=(.06,-.05,.44*ratio('resultat')/2),rot=(76,0,-7))
    jour((0,.1,.12));cam((-.1,-1.5,.40),(0,.05,.11),64,fstop=5.6)
def ux():
    fond('#e8e3f5')
    for t,x,y,r in(('p-lavaut',-.115,.01,8),('p-sweet',0,-.012,-3),('p-monservice',.115,.015,-12)):grp(telephone(t),(x,y,.002),(0,0,r))
    jour((0,0,0),k=3.5);cam((0,-.42,.62),(0,.0,0),62)
def data():
    fond('#dff0ea');cart('excel',.42,loc=(-.12,.13,.42*ratio('excel')/2-.004),rot=(78,0,10));cart('graph',.3,loc=(.17,-.03,.3*ratio('graph')/2-.004),rot=(76,0,-12));jour((0,.1,.12));cam((0,-1.3,.42),(.0,.05,.1),60,fstop=5.6)
def entretien():
    fond('#e4ecf2');grp(portable('j-tanti',112),(.03,.09,0),(0,0,-10));cart('maj',.24,loc=(-.12,-.13,.24*ratio('maj')/2),rot=(74,0,9));jour((0,.1,.1));cam((0,-1.02,.40),(0,.03,.09),60,fstop=5.6)
def audit():
    fond('#dde7f3');cart('audit',.21,r=.003,e=.002,loc=(-.07,0,.002),rot=(0,0,7));grp(telephone('p-cct'),(.12,.03,.002),(0,0,-9))
    st=tour([(0,0),(.0012,.002),(.004,.014),(.0045,.13),(.004,.138),(0,.139)],mat('#1f56c4',.25,coat=.7));st.rotation_euler=(math.pi/2,0,.5);st.location=(.045,-.13,.0075)
    jour((0,0,0),k=3.5);cam((0,-.5,.74),(0,-.005,0),62)
def tide(n,m):
    fond(P[n][0]);mad=False
    if m:
        grp(telephone('e-tel' if mad else 'p-'+n),(0,0,.0775),(82,0,-7));q=carte(.07,.05,.009,.012,face=ALU(),side=ALU());q.location=(0,.006,0);q.rotation_euler[2]=math.radians(-7)
        jour((0,.05,.1),k=3.9,feu=2);cam((0,-.72,.15),(0,0,.058),112,fstop=11)
    else:
        grp(portable('e-site' if mad else 'j-'+n,112),(0,.05,0),(0,0,-15));jour((0,.1,.1),k=3.9,feu=2);cam((0,-1.05,.36),(0,.05,.095),62,sh=(-.2,.0),fstop=7)
def studio(m):
    m0=mat('#e6ebf2',.9,bump=.1,scale=220)
    obj([(-4,-4,0),(4,-4,0),(4,4,0),(-4,4,0)],[(0,1,2,3)],[mat('#d3e1f5',.9,bump=.1,scale=220)],smooth=False)
    world((.82,.89,1),.66);so=soleil((44,0,-36),3.5,1.3);gobo(so,(0,.02,0),3.4,2.3 if not m else 1.5,1.75 if not m else 2.2,4 if not m else 2,2 if not m else 3,.05,feuilles=6 if not m else 4,graine=5)
    c=cam((0,-.001,2.4),(0,0,0),44 if not m else 50)
def iris(m):
    obj([(-4,-4,0),(4,-4,0),(4,4,0),(-4,4,0)],[(0,1,2,3)],[mat('#4f2bc0',.9,bump=.12,scale=240)],smooth=False)
    world((.80,.80,1),.72);so=soleil((46,0,-38),3.1,1.5);gobo(so,(.25,.05,0),3.0,2.1 if not m else 1.4,1.7 if not m else 2.2,3,2,.05,feuilles=5,graine=8)
    cam((0,-.001,2.4),(0,0,0),44 if not m else 50)
if __name__=='__main__' and sys.argv[1] in('tide','studio','iris'):
    q,n,m,k,sm=sys.argv[1],sys.argv[2],sys.argv[3]=='m',float(sys.argv[4]),int(sys.argv[5])
    S=reset(int((1000 if m else 1920)*k),int((1500 if m and q=='tide' else 1900 if m else 1080 if q=='tide' else 1350)*k),sm)
    tide(n,m) if q=='tide' else iris(m) if q=='iris' else studio(m)
    S.render.filepath=f'/home/claude/bl/out2/{"t-"+n if q=="tide" else q}-{sys.argv[3]}.png';bpy.ops.render.render(write_still=True);sys.exit()
if __name__=='__main__':
    n=sys.argv[1];k=float(sys.argv[2]);sm=int(sys.argv[3])
    w,h=(1280,1000) if n in P else (1400,1050)
    S=reset(int(w*k),int(h*k),sm)
    (projet(n) if n in P else globals()[n]())
    S.render.filepath=f'/home/claude/bl/out/{n}.png';bpy.ops.render.render(write_still=True)
