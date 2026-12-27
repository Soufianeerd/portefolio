import sys;sys.path.insert(0,'/home/claude/bl')
from lib import *
from bpy_extras.object_utils import world_to_camera_view as wc
mode=sys.argv[1];k=float(sys.argv[2]);sm=int(sys.argv[3]);mob=mode=='m'
S=reset(int((900 if mob else 2400)*k),int((940 if mob else 1240)*k),sm)
mur=mat('#e9edf2',.92,bump=.12,scale=140,var=.012);bois=mat('#d9c4a6',.42,bump=.05,scale=30,var=.05)
# bois clair : veines
n=bois.node_tree;tc=n.nodes['Texture Coordinate'];mp=n.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(.7,9,1);
for x in n.nodes:
    if x.type=='TEX_NOISE':n.links.new(tc.outputs['Object'],mp.inputs[0]);n.links.new(mp.outputs[0],x.inputs['Vector'])
w=obj([(-6,.62,-2),(6,.62,-2),(6,.62,4),(-6,.62,4)],[(0,1,2,3)],[mur],smooth=False)
d=carte(5,2.3,.01,.04,face=bois,side=bois);d.location=(0,-.52,-.04)
X=0 if mob else .40
# écran
W=1.02;H=W*9/16;alu=ALU();z0=.17
corps=carte(W+.022,H+.022,.018,.016,face=mat('#08090b',.14,coat=1),side=alu,b=.003)
ecr=carte(W,H,.008,.0004,face=mat(tex='reel',emit=.92,r=.16),side=mat('#050505',.4));ecr.location.z=.0157
g=grp([corps,ecr],(X,.12,z0+H/2+.011),(90,0,0))
pied=carte(.2,.36,.012,.012,face=alu,side=alu);pied.location=(X,.19,.17);pied.rotation_euler=(math.pi/2,0,0)
base=carte(.27,.21,.014,.008,face=alu,side=alu);base.location=(X,.14,0)
# clavier, souris
cl=mat('#eef0f3',.5);kb=[carte(.42,.118,.012,.009,face=alu,side=alu)]
for j,N in enumerate((15,15,14,13,9)):
    ww=.404/N
    for i in range(N):
        big=j==4 and i==4;q=carte(ww*.88,.0185,.003,.003,face=cl,side=cl,b=.0008);q.location=(-.202+ww*(i+.5),.043-j*.0215,.009);kb.append(q)
grp(kb,(X-.05,-.3,0),(3,0,0))
so=tour([(0,.026),(.012,.0255),(.022,.0225),(.029,.015),(.031,.006),(.030,0)],mat('#f4f5f7',.25,coat=.6));so.scale=(1,1.75,1);so.location=(X+.27,-.3,0)
# téléphone sur socle
grp(telephone('j-lavaut-m',.155),(X+.60 if not mob else X+.36,-.13 if not mob else -.26,.085),(76,0,-14 if not mob else -10))
so2=carte(.085,.075,.01,.018,face=alu,side=alu);so2.location=(X+.60 if not mob else X+.36,-.13+.01 if not mob else -.25,0)
# tasse
if not mob:
    ce=mat('#2563c9',.3,coat=.5);t=tour([(0,.002),(.034,.002),(.037,.006),(.041,.05),(.042,.092),(.0405,.094),(.039,.092),(.037,.05),(.033,.012),(0,.011)],ce);caf=tour([(0,.078),(.0392,.078)],mat('#3a2115',.08,coat=1))
    an=tube([(.040,0,.076),(.066,0,.074),(.070,0,.045),(.040,0,.024)],.0052,ce);grp([t,caf,an],(X-.72,-.22,0),(0,0,-150),1.05)
    # carnet et stylo
    c1=carte(.15,.21,.006,.014,face=mat('#1f56c4',.6,bump=.2,scale=400),side=mat('#f3f1ea',.8));c1.location=(X-.93,-.27,0);c1.rotation_euler[2]=.22
    st=tour([(0,0),(.0012,.002),(.004,.014),(.0045,.13),(.004,.138),(0,.139)],mat('#c9ccd1',.25,.9));st.rotation_euler=(math.pi/2,0,.75);st.location=(X-.97,-.21,.0186)
    # plante
    pot=tour([(0,0),(.06,0),(.066,.01),(.076,.12),(.076,.126),(.07,.126),(.066,.11),(0,.108)],mat('#f2f3f5',.55,bump=.1));ter=[pot];r=random.Random(5);fe=mat('#4c8a5c',.42,var=.18,coat=.15)
    for i in range(44):
        a=r.uniform(0,6.28);L=r.uniform(.22,.42);el=r.uniform(.75,1.42);W2=L*.07;v=[];f=[];N=18
        for q in range(N+1):
            u=q/N;ang=el-u*u*1.15;R=L*u*math.cos(ang*.96);Z=L*u*math.sin(max(ang,.15))*.96;wd=W2*math.sin(math.pi*min(1,u*.93+.07))**.8
            for s_,dz in((-1,.012*wd/W2),(0,0),(1,.012*wd/W2)):v.append((R*math.cos(a)-s_*wd*math.sin(a),R*math.sin(a)+s_*wd*math.cos(a),.108+Z+dz))
        for q in range(N):
            for s_ in(0,1):f.append((q*3+s_,q*3+s_+1,q*3+s_+4,q*3+s_+3))
        ter.append(obj(v,f,[fe]))
    grp(ter,(X-1.27,.2,0),(0,0,0),1.05)
world((.80,.88,1),.62);s=soleil((52,0,-38),5.2,.9);gobo(s,(X-.55,.5,.62),4,1.7,1.5,3,2,.05,feuilles=3);aire((-2.2,-2,2.2),(0,0,.3),1.6,22)
c=cam((0,-3.4,.43),None,56 if not mob else 78,(0,.012 if not mob else .0))
if mob:c.data.shift_y=.0
S.render.filepath=f'/home/claude/bl/out/bureau-{mode}.png'
bpy.context.view_layer.update()
pts=[wc(S,c,g.matrix_world@Vector(p)) for p in((-W/2,H/2,.0161),(W/2,-H/2,.0161))]
print('ECRAN',mode,[round(v*100,3) for v in(pts[0].x,1-pts[0].y,pts[1].x-pts[0].x,pts[0].y-pts[1].y)])
bpy.ops.render.render(write_still=True)
