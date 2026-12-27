import bpy,math,random,sys,os
from mathutils import Vector
T='/home/claude/bl/tex/'
def reset(w,h,s=64):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=s;S.cycles.use_denoising=True;S.cycles.denoiser='OPENIMAGEDENOISE'
    S.cycles.use_adaptive_sampling=True;S.cycles.adaptive_threshold=.03;S.cycles.max_bounces=6;S.cycles.sample_clamp_indirect=4;S.cycles.caustics_reflective=False;S.cycles.caustics_refractive=False
    S.render.resolution_x=w;S.render.resolution_y=h;S.render.use_persistent_data=True
    S.view_settings.view_transform='Khronos PBR Neutral';S.render.image_settings.file_format='PNG'
    W=bpy.data.worlds.new('w');S.world=W;W.use_nodes=True
    return S
def world(c=(.86,.92,1),k=.55):
    b=bpy.context.scene.world.node_tree.nodes.get('Background')
    b.inputs[0].default_value=(*c,1);b.inputs[1].default_value=k
def hx(h):
    h=h.lstrip('#');return tuple((lambda v:v/12.92 if v<=.04045 else((v+.055)/1.055)**2.4)(int(h[i:i+2],16)/255) for i in(0,2,4))
def mat(c='#ffffff',r=.5,m=0,coat=0,bump=0,scale=60,tex=None,emit=0,var=0,trans=0):
    M=bpy.data.materials.new('m');M.use_nodes=True;N=M.node_tree.nodes;L=M.node_tree.links;P=N['Principled BSDF']
    P.inputs['Base Color'].default_value=(*hx(c),1);P.inputs['Roughness'].default_value=r;P.inputs['Metallic'].default_value=m;P.inputs['Coat Weight'].default_value=coat;P.inputs['Coat Roughness'].default_value=.06
    if trans:P.inputs['Transmission Weight'].default_value=trans
    if tex:
        i=N.new('ShaderNodeTexImage');i.image=bpy.data.images.load(T+tex+'.png',check_existing=True);i.interpolation='Cubic'
        if emit:
            L.new(i.outputs[0],P.inputs['Emission Color']);P.inputs['Emission Strength'].default_value=emit;P.inputs['Base Color'].default_value=(.01,.01,.01,1)
        else:L.new(i.outputs[0],P.inputs['Base Color'])
    if bump or var:
        g=N.new('ShaderNodeTexCoord');n=N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=scale;n.inputs['Detail'].default_value=8;L.new(g.outputs['Object'],n.inputs['Vector'])
        if bump:
            b=N.new('ShaderNodeBump');b.inputs['Strength'].default_value=bump;b.inputs['Distance'].default_value=.004;L.new(n.outputs[0],b.inputs['Height']);L.new(b.outputs[0],P.inputs['Normal'])
        if var:
            n2=N.new('ShaderNodeTexNoise');n2.inputs['Scale'].default_value=2.2;n2.inputs['Detail'].default_value=6;L.new(g.outputs['Object'],n2.inputs['Vector'])
            R=N.new('ShaderNodeValToRGB');a=hx(c);R.color_ramp.elements[0].position=.3;R.color_ramp.elements[1].position=.72
            R.color_ramp.elements[0].color=(*[x*(1-var) for x in a],1);R.color_ramp.elements[1].color=(*[min(1,x*(1+var)) for x in a],1);L.new(n2.outputs[0],R.inputs[0]);L.new(R.outputs[0],P.inputs['Base Color'])
    return M
def obj(v,f,mats,mi=None,uv=None,smooth=True,name='o'):
    me=bpy.data.meshes.new(name);me.from_pydata(v,[],f);o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o)
    for m in mats:me.materials.append(m)
    for i,p in enumerate(me.polygons):
        p.material_index=mi[i] if mi else 0;p.use_smooth=smooth if smooth in(True,False) else smooth[i]
    if uv:
        u=me.uv_layers.new()
        for l in me.loops:u.data[l.index].uv=uv(v[l.vertex_index])
    me.update();return o
def carte(w,h,r=.02,t=.01,face=None,side=None,b=None):
    """plaque arrondie, face vers +Z, origine au centre de la base"""
    b=min(t*.3,.003) if b is None else b;n=10
    def loop(i,z):
        R=max(r-i,.0005);return[(sx*(w/2-r)+R*math.cos(a0+k*math.pi/2/n),sy*(h/2-r)+R*math.sin(a0+k*math.pi/2/n),z) for sx,sy,a0 in((1,1,0),(-1,1,math.pi/2),(-1,-1,math.pi),(1,-1,3*math.pi/2)) for k in range(n+1)]
    L=[loop(b,0),loop(0,b),loop(0,t-b),loop(b,t)];N=len(L[0]);v=sum(L,[])
    f=[];
    for j in range(3):
        for k in range(N):f.append((j*N+k,j*N+(k+1)%N,(j+1)*N+(k+1)%N,(j+1)*N+k))
    f.append(tuple(3*N+k for k in range(N)));f.append(tuple(reversed(range(N))))
    side=side or mat('#f5f6f8',.45);mi=[0]*(3*N)+[1,0]
    return obj(v,f,[side,face or side],mi,lambda p:(p[0]/w+.5,p[1]/h+.5),[True]*(3*N)+[False,False],'carte')
def tour(prof,m,n=64):
    """solide de révolution : [(rayon,z)]"""
    v=[(r*math.cos(2*math.pi*k/n),r*math.sin(2*math.pi*k/n),z) for r,z in prof for k in range(n)]
    f=[(j*n+k,j*n+(k+1)%n,(j+1)*n+(k+1)%n,(j+1)*n+k) for j in range(len(prof)-1) for k in range(n)]
    return obj(v,f,[m],name='tour')
def tube(pts,r,m):
    c=bpy.data.curves.new('c','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=6;c.resolution_u=24;s=c.splines.new('BEZIER');s.bezier_points.add(len(pts)-1)
    for p,q in zip(s.bezier_points,pts):p.co=q;p.handle_left_type=p.handle_right_type='AUTO'
    c.materials.append(m);o=bpy.data.objects.new('t',c);bpy.context.collection.objects.link(o);return o
def grp(os,loc=(0,0,0),rot=(0,0,0),s=1):
    e=bpy.data.objects.new('g',None);bpy.context.collection.objects.link(e)
    for o in os:o.parent=e
    e.location=loc;e.rotation_euler=[math.radians(a) for a in rot];e.scale=(s,)*3;return e
def soleil(rot,k=4,ang=1.2,c=(1,.95,.87)):
    l=bpy.data.lights.new('s','SUN');l.energy=k;l.angle=math.radians(ang);l.color=c;o=bpy.data.objects.new('s',l);bpy.context.collection.objects.link(o);o.rotation_euler=[math.radians(a) for a in rot];return o
def aire(loc,vers,taille,k,c=(1,1,1)):
    l=bpy.data.lights.new('a','AREA');l.size=taille;l.energy=k;l.color=c;o=bpy.data.objects.new('a',l);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(vers)-Vector(loc)).to_track_quat('-Z','Y').to_euler();return o
def cam(loc,vers=None,f=50,sh=(0,0),fstop=None,foc=None):
    c=bpy.data.cameras.new('c');c.lens=f;c.shift_x,c.shift_y=sh;o=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(o);o.location=loc
    o.rotation_euler=(Vector(vers)-Vector(loc)).to_track_quat('-Z','Y').to_euler() if vers else (math.pi/2,0,0)
    if fstop:c.dof.use_dof=True;c.dof.aperture_fstop=fstop;c.dof.focus_distance=foc or (Vector(vers)-Vector(loc)).length
    bpy.context.scene.camera=o;return o
def gobo(soleil_o,centre,dist=4,larg=1.5,haut=1.9,nx=2,ny=3,ep=.07,feuilles=0,graine=2):
    """fenêtre hors champ placée dans l'axe du soleil : seuls ses montants portent une ombre"""
    d=soleil_o.rotation_euler.to_matrix()@Vector((0,0,1));g=bpy.data.objects.new('g',None);bpy.context.collection.objects.link(g);g.location=Vector(centre)+d*dist;g.rotation_euler=soleil_o.rotation_euler
    m=mat('#ffffff',.9);P=[]
    def b(x,y,w,h):P.append((x-w/2,y-h/2,x+w/2,y+h/2))
    B=6
    b(-larg/2-B/2,0,B,2*B);b(larg/2+B/2,0,B,2*B);b(0,haut/2+B/2,larg+2*ep,B);b(0,-haut/2-B/2,larg+2*ep,B)
    for i in range(1,nx):b(-larg/2+larg*i/nx,0,ep,haut)
    for i in range(1,ny):b(0,-haut/2+haut*i/ny,larg,ep*.7)
    v=[];f=[]
    for a in P:
        k=len(v);v+=[(a[0],a[1],0),(a[2],a[1],0),(a[2],a[3],0),(a[0],a[3],0)];f.append((k,k+1,k+2,k+3))
    rnd=random.Random(graine)
    for t in range(feuilles):
        x=-larg*.42+larg*.30*t+rnd.uniform(-.05,.05);y=-haut*.5;a=rnd.uniform(1.2,1.75);cote=1
        for q in range(15):
            nx_,ny_=x+.085*math.cos(a),y+.085*math.sin(a);k=len(v);px,py=-.004*math.sin(a),.004*math.cos(a)
            v+=[(x-px,y-py,.05),(x+px,y+py,.05),(nx_+px,ny_+py,.05),(nx_-px,ny_-py,.05)];f.append((k,k+1,k+2,k+3));x,y=nx_,ny_;a+=rnd.uniform(-.10,.08);cote=-cote
            if q<2:continue
            L=.17*(1-q/22)*rnd.uniform(.8,1.15);W=L*.21;b_=a+cote*rnd.uniform(.6,1.0);ca,sa=math.cos(b_),math.sin(b_);k=len(v)
            pr=[(0,0),(.12,.45),(.28,.88),(.45,1),(.65,.8),(.85,.36),(1,0),(.85,-.36),(.65,-.8),(.45,-1),(.28,-.88),(.12,-.45)]
            for u,w in pr:v.append((x+u*L*ca-w*W*sa,y+u*L*sa+w*W*ca,.05))
            f.append(tuple(range(k,k+len(pr))))
    o=obj(v,f,[m],smooth=False);o.parent=g
    for z in('camera','diffuse','glossy','transmission'):setattr(o,'visible_'+z,False)
    return o
ALU=lambda:mat('#c9ccd1',.32,.95)
def telephone(tex,h=.147,c='#1c1f24'):
    w=h*.487;o=[carte(w,h,w*.17,.0078,side=mat('#8d9299',.25,.9))]
    n=carte(w-.0016,h-.0016,w*.16,.0009,face=mat('#050506',.12,coat=1),side=mat('#050506',.2));n.location.z=.0074;o.append(n)
    e=carte(w-.0056,h-.0056,w*.135,.0004,face=mat(tex=tex,emit=.95,r=.12),side=mat('#050506',.2));e.location.z=.0081;o.append(e)
    i=carte(w*.285,.0054,.0027,.0002,face=mat("#020202",.2));i.location=(0,h/2-.0080,.0086);o.append(i);return o
def portable(tex,angle=108,W=.312,D=.216):
    alu=ALU();b=carte(W,D,.011,.0105,face=alu,side=alu,b=.002);b.location=(0,0,.001);o=[b]
    n=mat('#17191c',.5);k=mat('#24272b',.45)
    c=carte(W*.885,D*.47,.004,.0003,face=mat('#a9adb3',.5,.8));c.location=(0,D*.175,.0114);o.append(c)
    rows=[14,14,13,12,11];y=D*.175+D*.47/2-.011
    for j in range(5):
        N=rows[j];ww=W*.86/N
        for i in range(N):
            q=carte(ww*.86,.0165,.0022,.0012,face=k,side=k,b=.0003);q.location=(-W*.43+ww*(i+.5),y-j*.0194,.0114);o.append(q)
    p=carte(W*.4,D*.37,.005,.0002,face=mat('#bfc3c8',.28,.9));p.location=(0,-D*.27,.0114);o.append(p)
    H=(W-.012)*.625+.012;x=[]
    s=carte(W,H,.011,.0052,face=mat('#07080a',.15,coat=1),side=alu,b=.0012);s.location=(0,H/2,0);x.append(s)
    e=carte(W-.0125,(W-.0125)*.625,.006,.0003,face=mat(tex=tex,emit=.95,r=.14),side=mat('#050506',.3));e.location=(0,H/2,.0051);x.append(e)
    g=grp(x,(0,D/2-.003,.0112),(180-angle,0,0));
    g.rotation_euler=(math.radians(180-angle),0,0);o.append(g);return o
def rendu(p):
    bpy.context.scene.render.filepath=p;bpy.ops.render.render(write_still=True)
