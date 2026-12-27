import numpy as np, cv2
def _perlin(n,cells,seed):
    r=np.random.default_rng(seed*1009+cells);g=r.uniform(0,2*np.pi,(cells+1,cells+1));gx,gy=np.cos(g),np.sin(g);x=np.arange(n,dtype=np.float32)*cells/n;i=x.astype(int);f=x-i;s=f*f*f*(f*(6*f-15)+10)
    I,J=np.meshgrid(i,i);FX,FY=np.meshgrid(f,f);U,V=np.meshgrid(s,s);d=lambda a,b:gx[J+b,I+a]*(FX-a)+gy[J+b,I+a]*(FY-b)
    return ((d(0,0)*(1-U)+d(1,0)*U)*(1-V)+(d(0,1)*(1-U)+d(1,1)*U)*V).astype(np.float32)
def fbm(n,l,seed):
    o=0
    for c,a in l:o=o+a*_perlin(n,c,seed)*1.6
    return o
