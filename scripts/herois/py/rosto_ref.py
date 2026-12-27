# vistas ortográficas do rosto com régua, pra escolher os pontos
import sys,numpy as np,cv2
from gl import *
B="/tmp/corpo/ubc/Base Characters/Godot - UE/";Tx="/tmp/corpo/ubc/Base Characters/Textures/"
def carrega(f):
    g=G(B+f);o=[]
    for n,name,p in g.prims():
        a=p['attributes'];o.append(dict(nome=g.j['materials'][p['material']]['name'],P=g.acc(a['POSITION']).astype(float),N=g.acc(a['NORMAL']).astype(float),U=g.acc(a['TEXCOORD_0']).astype(float),I=g.acc(p['indices']).reshape(-1,3).astype(int),J=g.acc(a['JOINTS_0']),W=g.acc(a['WEIGHTS_0'])))
    return g,o
def orto(partes,texs,eixo,x0,x1,y0,y1,S,luz=(.3,.5,.8)):
    W,H=int((x1-x0)*S),int((y1-y0)*S);Z=np.full((H,W),-9.);C=np.full((H,W,3),150.)
    l=np.array(luz)/np.linalg.norm(luz)
    for o,t in zip(partes,texs):
        P=o['P'];N=o['N']
        if eixo=='f':X,D=P[:,0],P[:,2]
        else:X,D=P[:,2],P[:,0]
        px=(X-x0)*S;py=(y1-P[:,1])*S;sh=np.clip(N@(l if eixo=='f' else np.array([l[2],l[1],l[0]])),0,1)*.75+.35
        for a,b,c in o['I']:
            xs=px[[a,b,c]];ys=py[[a,b,c]]
            if xs.max()<0 or xs.min()>W or ys.max()<0 or ys.min()>H:continue
            u0,u1=max(0,int(xs.min())),min(W-1,int(xs.max())+1);v0,v1=max(0,int(ys.min())),min(H-1,int(ys.max())+1)
            if u1<u0 or v1<v0:continue
            gx,gy=np.meshgrid(np.arange(u0,u1+1)+.5,np.arange(v0,v1+1)+.5);d=(ys[1]-ys[2])*(xs[0]-xs[2])+(xs[2]-xs[1])*(ys[0]-ys[2])
            if abs(d)<1e-9:continue
            w0=((ys[1]-ys[2])*(gx-xs[2])+(xs[2]-xs[1])*(gy-ys[2]))/d;w1=((ys[2]-ys[0])*(gx-xs[2])+(xs[0]-xs[2])*(gy-ys[2]))/d;w2=1-w0-w1
            m=(w0>=-1e-6)&(w1>=-1e-6)&(w2>=-1e-6)
            if not m.any():continue
            z=w0*D[a]+w1*D[b]+w2*D[c];s=Z[v0:v1+1,u0:u1+1];m&=z>s
            if not m.any():continue
            s[m]=z[m];uv=w0[...,None]*o['U'][a]+w1[...,None]*o['U'][b]+w2[...,None]*o['U'][c];q=(w0*sh[a]+w1*sh[b]+w2*sh[c])
            if t is None:col=np.full(z.shape+(3,),(60,50,45.))
            else:
                h,w=t.shape[:2];col=t[np.clip((uv[...,1]%1*h).astype(int),0,h-1),np.clip((uv[...,0]%1*w).astype(int),0,w-1)].astype(float)
            C[v0:v1+1,u0:u1+1][m]=(col*q[...,None])[m]
    return np.clip(C,0,255).astype(np.uint8)
def regua(im,x0,y1,S,passo=.02):
    H,W=im.shape[:2]
    for k in range(-40,40):
        x=(k*passo-x0)*S
        if 0<=x<W:cv2.line(im,(int(x),0),(int(x),H),(255,255,255) if k%5 else (0,255,255),1);cv2.putText(im,f'{k*passo*100:.0f}',(int(x)+1,10),0,.32,(0,0,255),1)
    for k in range(60,100):
        y=(y1-k*passo)*S
        if 0<=y<H:cv2.line(im,(0,int(y)),(W,int(y)),(255,255,255) if k%5 else (0,255,255),1);cv2.putText(im,f'{k*passo*100:.0f}',(1,int(y)-1),0,.32,(0,0,255),1)
    return im
if __name__=='__main__':
    for f,tex,y0,y1,out in (("Superhero_Male_FullBody.gltf","T_Superhero_Male_Ligh.png",1.52,1.84,'m'),("Superhero_Female_FullBody.gltf","T_Superhero_Female_Light_BaseColor.png",1.48,1.80,'f')):
        g,o=carrega(f);t=cv2.imread(Tx+tex);e=cv2.imread(Tx+"T_Eye_Brown.png");ts=[{'MI_Eyes':e}.get(x['nome'],None if 'Hair' in x['nome'] else t) for x in o]
        S=2400;a=regua(orto(o,ts,'f',-.13,.13,y0,y1,S),-.13,y1,S);b=regua(orto(o,ts,'l',-.17,.13,y0,y1,S),-.17,y1,S)
        cv2.imwrite(f'/tmp/rosto_{out}.jpg',np.hstack([a,b]))
