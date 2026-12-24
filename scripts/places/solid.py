import json,numpy as np
from PIL import Image
T=np.fromfile('tri.f32','<f4').reshape(-1,3,3);O=np.fromfile('tri.u32','<u4');J=json.load(open('objs.json'))
import re
soft=re.compile(r'flower|leaf|leaves|foliage|plants|StringLights|awning|Fabric|branches|bulb|chains|curtain|courtain|scarf|Letters|bakery',re.I)
hard=np.array([not soft.search(o['m']) and o['k']!=1 for o in J])
ground=np.array([bool(re.search(r'cobble|pavement|ground|curb|manhole',o['m'],re.I)) for o in J])
rng=np.random.default_rng(1)
a=np.linalg.norm(np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]),axis=1)/2
n=np.ceil(a/.03).astype(int).clip(1,40000);t=np.repeat(np.arange(len(T)),n);r=rng.random((len(t),2));f=r.sum(1)>1;r[f]=1-r[f]
P=T[t,0]+(T[t,1]-T[t,0])*r[:,:1]+(T[t,2]-T[t,0])*r[:,1:];o=O[t]
C=.5;x0,z0=-54,-48;W,H=int(114/C),int(122/C);i=((P[:,0]-x0)/C).astype(int).clip(0,W-1);j=((P[:,2]-z0)/C).astype(int).clip(0,H-1);k=j*W+i
g=ground[o];G=np.full(W*H,.2);s=np.zeros(W*H);c=np.zeros(W*H);np.add.at(s,k[g],P[g,1]);np.add.at(c,k[g],1);G=np.where(c>0,s/np.maximum(c,1),.2)
hd=hard[o]&~g
body=hd&(P[:,1]>.75)&(P[:,1]<2.3);cnt=np.zeros(W*H);np.add.at(cnt,k[body],1)
top=np.full(W*H,-9.);np.maximum.at(top,k[hd],P[hd,1])
tall=hd&(P[:,1]>3);tc=np.zeros(W*H);np.add.at(tc,k[tall],1)
solid=(cnt>=2)
# inside a building: roof above, closed off from the street
roof=(top>6)
free=~solid.reshape(H,W)
from scipy.ndimage import label,binary_closing
wall=binary_closing(solid.reshape(H,W),iterations=2)|solid.reshape(H,W)
lab,nl=label(~wall);cx,cz=-20,8
st=lab[int((cz-z0)/C),int((cx-x0)/C)];size=np.bincount(lab.ravel());print('open label',st,size[st]*C*C,'m2',nl)
open_=(lab==st)|(lab==lab[int((36-z0)/C),int((24-x0)/C)]);Hh=np.where(open_,0,np.maximum(top.reshape(H,W),np.where(roof.reshape(H,W),6,0)))
Hh=np.where(~open_&(Hh<3)&~solid.reshape(H,W),12,Hh)
Hh=np.where((lab==0)&~solid.reshape(H,W),0,Hh)
q=np.where(Hh>0,np.where(Hh>3,np.round(Hh/1.5)*1.5,np.round(Hh/.3)*.3),0)
from scipy.ndimage import maximum_filter
hl,hn=label((q==0)&~open_);hs=np.bincount(hl.ravel());pit=(hl>0)&(hs[hl]<120)
q=np.where(pit,maximum_filter(q,5),q)
boxes=[]
def rects(val,skip):
    done=val==skip;out=[]
    for y in range(H):
        x=0
        while x<W:
            if done[y,x]: x+=1;continue
            v=val[y,x];x2=x
            while x2+1<W and not done[y,x2+1] and val[y,x2+1]==v: x2+=1
            y2=y
            while y2+1<H and (val[y2+1,x:x2+1]==v).all() and not done[y2+1,x:x2+1].any(): y2+=1
            done[y:y2+1,x:x2+1]=True;out.append((x0+x*C,z0+y*C,x0+(x2+1)*C,z0+(y2+1)*C,float(v)));x=x2+1
    return out
B=rects(q,0)
side=np.where(open_&(G.reshape(H,W)>.26),np.round(G.reshape(H,W)/.05)*.05,0);S=rects(side,0)
print(len(B),len(S),sorted(set(np.round(side[side>0],2).tolist())))
json.dump({'solid':[[round(v,2) for v in b] for b in B],'walk':[[round(v,2) for v in b] for b in S]},open('solid.json','w'),separators=(',',':'))
im=np.zeros((H,W,3),np.uint8);im[open_]=(90,160,90);im[~open_]=np.stack([np.clip(q*10,40,255)]*3,-1)[~open_];im[side>0]=(200,190,120)
Image.fromarray(im).resize((W*4,H*4),0).save('solid.png')

from scipy.ndimage import distance_transform_edt as DT
tall=DT(~(q>3.2))*C;low=DT(q==0)*C;c=[]
for j in range(H):
    for i in range(W):
        x,z=x0+(i+.5)*C,z0+(j+.5)*C
        if np.hypot(x-34,z-37)<24 and low[j,i]>1.6 and lab[j,i]==lab[int((36-z0)/C),int((24-x0)/C)]: c.append((float(low[j,i]),x,z))
c.sort(reverse=True);out=[]
for a in c:
    if all(np.hypot(a[1]-b[1],a[2]-b[2])>4.4 for b in out): out.append(a)
print([(round(a[1],1),round(a[2],1),round(a[0],1)) for a in out])
