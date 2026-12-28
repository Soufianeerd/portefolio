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
P={'maddakos':('#8fc6bf',0),'garage':('#9db9ea',0),'chantier':('#dccaa6',0),'cabinet':('#c5bfef',0),'gazela':('#e8c9ae',0),'gesall':('#b9a4ec',0),'recrutement':('#b9cdf2',0),'sante':('#bfe0cf',0),'bureau':('#cfd5e6',0),'terrain':('#c9d9ea',0),'lavaut':('#8fc0ee',0),'cct':('#d8c09a',0),'sweet':('#f2b8c9',0),'monservice':('#a9bdf0',0),'maddak':('#9cc4ae',0),'tanti':('#e9a196',0),'saulxures':('#c9cdbb',0),'garage2a':('#cfd6df',0),'tomsax':('#b8a58c',0),'sfpauto':('#a9b8cc',0),'iapsal':('#b7b4ec',0),'avocat':('#7fa3b3',0)}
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
def formation():
    fond('#e2dcf8');grp(portable('j-formation',112),(0,.05,0),(0,0,-12));jour((0,.1,.1));cam((0,-1.0,.42),(.0,.05,.10),64,fstop=5.6)
def conseil():
    fond('#dde6f6');cart('route',.44,r=.014,loc=(.07,.1,.44*ratio('route')/2),rot=(77,0,-8));cart('decider',.25,r=.011,loc=(-.235,-.05,.25*ratio('decider')/2),rot=(74,0,11));jour((0,.1,.12));cam((0,-1.3,.42),(-.03,.05,.1),66,fstop=5.6)
def reparation():
    fond('#e3e0ec');grp(telephone('p-casse'),(-.035,0,.002),(0,0,11))
    v=mat('#5a34c8',.35,coat=.5);t=tour([(0,0),(.0055,.001),(.0062,.006),(.0056,.03),(.0062,.062),(.0048,.07),(0,.0702)],v);t.rotation_euler=(math.pi/2,0,-.42);t.location=(.095,-.075,.0065)
    l=tour([(0,0),(.0014,0),(.0014,.05),(.0009,.057),(0,.0572)],ALU());l.rotation_euler=(math.pi/2,0,math.pi-.42);l.location=(.095,-.075,.0065)
    jour((0,0,0),k=3.5);cam((0,-.42,.62),(.02,-.008,0),112)
def poussiere(o_z,w,d,n,graine=4):
    """Grains et peluches posés sur le dessus d'un appareil."""
    R=random.Random(graine);M=[mat(c,1) for c in('#8b8378','#a49a8c','#6d665d')];O=[]
    for i in range(n):
        x=R.gauss(0,w*.27);y=R.gauss(0,d*.27)
        if abs(x)>w*.47 or abs(y)>d*.45:continue
        r=R.choice((.0006,.0008,.0011,.0016))*R.uniform(.7,1.3);v=[];N=7
        for k in range(N):
            a=2*math.pi*k/N;q=r*R.uniform(.6,1.5);v.append((x+q*math.cos(a),y+q*math.sin(a),o_z+.0001))
        v.append((x,y,o_z+r*.8));O.append(obj(v,[(k,(k+1)%N,N) for k in range(N)],[R.choice(M)]))
    for i in range(34):
        x=R.uniform(-w*.45,w*.45);y=R.uniform(-d*.42,d*.42);L=R.uniform(.012,.03);a=R.uniform(0,6.3)
        O.append(tube([(x+L*t*math.cos(a+t*R.uniform(-1.5,1.5)),y+L*t*math.sin(a+t*R.uniform(-1,1)),o_z+.0006+.0022*math.sin(3.1*t)) for t in(0,.35,.7,1)],.00028,M[1]))
    return O
def console(sale):
    """Console de salon dessinée pour ce site : aucun modèle de marque."""
    W,D=.33,.25;c='#aaa294' if sale else '#f3f4f8';co=mat(c,.95 if sale else .22,coat=0 if sale else .7,bump=.5 if sale else 0,scale=90,var=.28 if sale else 0);n=mat('#15161c' if not sale else '#3b3834',.3 if not sale else .95,bump=.4 if sale else 0,scale=120)
    b=carte(W-.012,D-.012,.03,.018,face=n,side=n);b.location.z=.024;O=[b]
    for z in(.004,.040):q=carte(W,D,.036,.021,face=co,side=co,b=.004);q.location.z=z;O.append(q)
    for i in range(9):
        f=carte(.0045,.085,.002,.0006,face=n,side=n,b=.0001);f.location=(-.125+i*.0125,.045,.0608);O.append(f)
    l=mat('#2b2926' if sale else '#6a45e8',.6);l.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=(*hx('#7b55ff'),1);l.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=0 if sale else 5
    k=carte(.11,.0032,.0015,.0015,face=l,side=l,b=.0003);k.rotation_euler=(math.pi/2,0,0);k.location=(.07,-D/2+.0052,.0325);O.append(k)
    f=carte(.115,.0036,.0016,.001,face=mat('#050506',.4),side=mat('#050506',.4),b=.0002);f.rotation_euler=(math.pi/2,0,0);f.location=(-.075,-D/2+.0052,.0325);O.append(f)
    if sale:O+=poussiere(.0611,W,D,2600)
    return O
def manette(sale):
    m=mat('#a29a8c' if sale else '#f3f4f8',.95 if sale else .25,coat=0 if sale else .6,var=.25 if sale else 0);n=mat('#3b3834' if sale else '#17181e',.9 if sale else .35);O=[]
    c=carte(.118,.062,.026,.026,face=m,side=m,b=.008);O.append(c)
    for a in(-1,1):
        g=carte(.04,.088,.0195,.027,face=m,side=m,b=.0095);g.location=(a*.052,-.022,-.0005);g.rotation_euler=(0,0,a*.30);O.append(g)
        j=tour([(0,0),(.0105,0),(.0105,.002),(.0045,.003),(.0045,.009),(.0088,.0105),(.0088,.0128),(.0068,.0125),(0,.0118)],n);j.location=(a*.024,-.014,.0255);O.append(j)
    for x,y in((0,1),(1,0),(0,-1),(-1,0)):
        b=tour([(0,0),(.0038,0),(.0038,.0016),(.003,.0022),(0,.0022)],n);b.location=(.046+x*.0078,.012+y*.0078,.0258);O.append(b)
    for w,h in((.0215,.0068),(.0068,.0215)):q=carte(w,h,.0015,.002,face=n,side=n,b=.0005);q.location=(-.046,.012,.0258);O.append(q)
    if sale:O+=poussiere(.0262,.115,.06,260,9)
    return O
def telerep(tex,e):
    n=mat('#121318',.3,coat=.6);W,H=.66,.385;s=carte(W,H,.012,.022,face=n,side=mat('#2a2c33',.4,.6));t=carte(W-.016,(W-.016)*.5625,.004,.0004,face=mat(tex=tex,emit=e,r=.12,coat=.8),side=n);t.location=(0,0,.0221)
    x=grp([s,t],(0,.02,.055+H/2),(90,0,0));O=[x]
    for a in(-1,1):q=carte(.03,.17,.01,.01,face=n,side=n);q.location=(a*.23,0,0);O.append(q);p=carte(.018,.018,.006,.06,face=n,side=n);p.location=(a*.23,.012,.005);O.append(p)
    return O
def rtel(ok):
    fond('#dfe0f3');grp(telephone('p-neuf' if ok else 'p-casse2'),(0,0,.002),(0,0,9))
    if not ok:
        R=random.Random(3);v=mat('#dfe9f5',.05,coat=1)
        for i in range(26):
            a=R.uniform(-.9,1.2);r=R.uniform(.046,.075);x,y=r*math.cos(a),.02+r*math.sin(a);q=[(x+R.uniform(.001,.0036)*math.cos(k*2.1+a),y+R.uniform(.001,.0036)*math.sin(k*2.1+a)) for k in range(3)];obj([(u,w,.0008) for u,w in q]+[(u,w,.0016) for u,w in q],[(3,4,5),(0,1,4,3),(1,2,5,4),(2,0,3,5)],[v],smooth=False)
    jour((0,0,0),k=3.5);cam((0,-.30,.36),(0,-.003,0),92)
def rcon(ok):
    fond('#dfe0f3');grp(console(not ok),(-.03,.055,0),(0,0,-24));grp(manette(not ok),(.125,-.135,0),(0,0,16));jour((0,0,.05),k=3.6);cam((0,-.72,.52),(.022,-.012,.02),56)
def rtv(ok):
    fond('#dfe0f3');grp(telerep('tv-marche' if ok else 'tv-panne',1.15 if ok else .8),(0,.1,0),(0,0,-7));jour((0,.1,.2),k=3.4 if ok else 3.0);cam((0,-1.75,.36),(0,.08,.215),66)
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
if __name__=='__main__' and sys.argv[1] in('rtel','rcon','rtv'):
    n,ok,k,sm=sys.argv[1],sys.argv[2]=='ok',float(sys.argv[3]),int(sys.argv[4]);S=reset(int(1200*k),int(916*k),sm);globals()[n](ok)
    S.render.filepath=f'/home/claude/bl/out/{n}-{sys.argv[2]}.png';bpy.ops.render.render(write_still=True);sys.exit()
if __name__=='__main__':
    n=sys.argv[1];k=float(sys.argv[2]);sm=int(sys.argv[3])
    w,h=(1280,1000) if n in P else (1400,1050)
    S=reset(int(w*k),int(h*k),sm)
    (projet(n) if n in P else globals()[n]())
    S.render.filepath=f'/home/claude/bl/out/{n}.png';bpy.ops.render.render(write_still=True)
