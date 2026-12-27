import cv2,subprocess as sp,numpy as np
c=cv2.VideoCapture('/tmp/s.mp4');W,H=1920,1080;fps=30
L=np.arange(256,dtype=np.uint8)
for h in range(180):
    if h<=17 or h>=172:L[h]=108
    elif h<=54:L[h]=104
    elif h<=96:L[h]=106
S=np.arange(256,dtype=np.uint8)
def rec(f):
    g=cv2.cvtColor(f,cv2.COLOR_BGR2HSV);g[...,0]=cv2.LUT(g[...,0],L);return cv2.cvtColor(g,cv2.COLOR_HSV2BGR)
def masque(tel):
    m=np.zeros((H,W),np.uint8);cv2.rectangle(m,(572,118),(1851,947),255,-1)
    if tel:
        cv2.rectangle(m,(1597,600),(1851,1020-52),255,-1);cv2.rectangle(m,(1597+52,900),(1851-52,1020),255,-1)
        for x in(1649,1799):cv2.circle(m,(x,968),52,255,-1)
    return m>0
M0,M1=masque(0),masque(1)
segs=[(0,39.0),(42.9,52.55),(55.6,68.75)]
def enc(o,w,h,crf,extra=()):
    return sp.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1920x1080','-r','30','-i','-',*extra,'-vf',f'scale={w}:{h}','-c:v','libx264','-preset','slow','-crf',str(crf),'-pix_fmt','yuv420p','-movflags','+faststart',o],stdin=sp.PIPE)
A=enc('/tmp/muet.mp4',1920,1080,25);B=enc('reel-boucle.mp4',1280,720,29,('-an',))
SL=[cv2.imread(f'tex/sl-{k}.png') for k in('maddakos','garage','chantier','cabinet')];D=7.65/4
def diapo(u):
    k=min(3,int(u/D));z=lambda i,v:cv2.warpAffine(SL[i],cv2.getRotationMatrix2D((1210,532),0,1+.012*v/D),(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    a=z(k,u-k*D);r=(u-k*D)/.3
    return a if k==0 or r>=1 else cv2.addWeighted(z(k-1,u-(k-1)*D),1-r,a,r,0)
fin=cv2.imread('tex/fin.png');n=0;prev=None
while True:
    ok,f=c.read()
    if not ok:break
    t=n/fps;n+=1;s=next((s for s in segs if s[0]<=t<s[1]),None)
    if not s:continue
    o=f
    if t<4.9 or t>11.0:
        o=rec(f)
        if 17.9<t<61 and not 42.9<=t<44.9 and t<60.8:
            m=M1 if t<35 or (52<t) else M0
            if 55<t:m=None
            if m is not None:
                k=o.copy();o=np.where(m[...,None],f,o)
                if 36<t<39.2:o[145:190,1525:1815]=k[145:190,1525:1815]
    if 44.9<=t<52.55:o=diapo(t-44.9)
    if t>68.2:o=cv2.addWeighted(o,max(0,1-(t-68.2)/.5),fin,min(1,(t-68.2)/.5),0)
    if abs(t-25.5)<.01:cv2.imwrite('/tmp/a1.png',o)
    if abs(t-22)<.01:0
    if n in(int(13*30),int(33*30),int(38*30),int(47*30),int(58*30),int(66*30)):cv2.imwrite(f'/tmp/a{n}.png',o)
    b=o.tobytes();A.stdin.write(b)
    if 18.0<=t<38.9 or 45.1<=t<52.5:B.stdin.write(b)
b=fin.tobytes()
for _ in range(96):A.stdin.write(b)
for p in(A,B):p.stdin.close();p.wait()
