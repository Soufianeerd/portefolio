import sys;sys.path.insert(0,'/home/claude/bl')
from scenes import *
mode,N,k,sm=sys.argv[1],int(sys.argv[2]),float(sys.argv[3]),int(sys.argv[4]);seul=[int(x) for x in sys.argv[5].split(',')] if len(sys.argv)>5 else range(N)
m=mode=='m';S=reset(int((720 if m else 1440)*k),int((900 if m else 810)*k),sm)
fond('#dfe8f3')
if m:F=[('mail',.4,-.05,.36,3),('fiche',.36,.08,.18,-4),('devis',.4,-.05,.03,3),('agenda',.34,.09,-.12,-4),('excel',.4,-.03,-.33,2)]
else:F=[('mail',.37,-.47,.2,4),('fiche',.33,-.25,-.09,-5),('devis',.38,-.02,.2,3),('agenda',.32,.24,-.09,-4),('excel',.36,.48,.17,4)]
D=[(.12,-.2,38),(-.4,.16,-31),(.33,.2,24),(-.18,-.12,-52),(.06,.12,17)] if not m else [(.12,-.25,38),(-.1,.26,-31),(.1,.1,24),(-.12,-.1,-52),(.05,.32,17)]
C=[cart(t,w,rot=(0,0,0)) for t,w,*_ in F]
r=random.Random(11);PA=[]
for i in range(12 if not m else 10):
    t='papier1' if i%2 else 'papier2';w=.2;v=[];f=[];n=12;h=w*1.37;a1,a2=r.uniform(-1,1),r.uniform(-1,1)
    for j in range(n+1):
        for q in range(n+1):
            x=(q/n-.5);y=(j/n-.5);v.append((x*w,y*h,.004+.018*(max(0,x*a1+y*a2)**2)*4+.003*math.sin(7*x+3*y+i)))
    for j in range(n):
        for q in range(n):A=j*(n+1)+q;f.append((A,A+1,A+n+2,A+n+1))
    o=obj(v,f,[mat(tex=t,r=.75)],uv=lambda p,w=w,h=h:(p[0]/w+.5,p[1]/h+.5))
    lx,ly=(.62,.34) if not m else (.24,.46);x,y=r.uniform(-lx,lx),r.uniform(-ly,ly);PA.append((o,x,y,r.uniform(-60,60),i))
cor=tube([(x,y,.0035) for _,_,x,y,_ in F],.0036,mat('#1f63e0',.28,coat=.6));cor.data.bevel_factor_mapping_end='SPLINE'
world((.82,.89,1),.62);s=soleil((46,0,-42),3.6,1.1);gobo(s,(0,.05,0),3.2,1.75,1.7,3,2,.045,feuilles=3)
if m:cam((0,-1.0,1.75),(0,0,0),71)
else:cam((0,-1.05,1.42),(0,.045,0),47)
E=lambda t:t*t*(3-2*t);cl=lambda t:max(0,min(1,t))
for i in seul:
    t=i/(N-1)
    for j,(g,(n,w,x,y,a),(dx,dy,da)) in enumerate(zip(C,F,D)):
        u=E(cl((t-.16-.075*j)/.36));g.location=(dx+(x-dx)*u,dy+(y-dy)*u,.012+.014*j*(1-u)+.10*math.sin(math.pi*u)+.0 if u<1 else .004);g.rotation_euler[2]=math.radians(da+(a-da)*u)
        if u>=1:g.location.z=.004
    for o,x,y,a,j in PA:
        u=E(cl((t-.03*(j%6))/.42));q=math.atan2(y,x);d=1.9*u*u;o.location=(x+math.cos(q)*d,y+math.sin(q)*d*.9,.03+.0045*j+.22*math.sin(math.pi*min(1,u*1.0)));o.rotation_euler=(.5*u*math.sin(j),.6*u*math.cos(j),math.radians(a+90*u*(1 if j%2 else -1)))
    e=E(cl((t-.72)/.26));cor.data.bevel_factor_end=max(.0001,e);cor.hide_render=e<=0
    S.render.filepath=f'/home/claude/bl/out/{mode}{i:03d}.png';bpy.ops.render.render(write_still=True)
