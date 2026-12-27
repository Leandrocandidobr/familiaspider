# Por onde se anda a pé: retas dentro das calçadas e das ruas sem carro.
import json,pickle,math,time
import numpy as np, shapely
from shapely.geometry import LineString,box
from shapely.ops import unary_union
from scipy.ndimage import distance_transform_edt
t0=time.time()
A=pickle.load(open('areas.pkl','rb'));V=json.load(open('vias.json'));P=pickle.load(open('dentro.pkl','rb'))
from shapely import affinity
casas=unary_union([affinity.translate(affinity.rotate(box(-w/2-.25,-d/2-.25,w/2+.25,d/2+.25),q[7],origin=(0,0),use_radians=True),x,z) for q in P for x,z,w,d,h in q[8]])
carros=unary_union([LineString(f['p']).buffer(2.1) for f in V['f']])
area=A['cal'].union(A['asf'].difference(carros)).difference(casas).difference(A['agua'])
R=.5;x0,z0,x1,z1=-560,-560,560,480;nx,nz=int((x1-x0)/R),int((z1-z0)/R)
from PIL import Image,ImageDraw
im=Image.new('1',(nx,nz),0);dr=ImageDraw.Draw(im)
def poly(q,v):
    dr.polygon([((x-x0)/R,(z-z0)/R) for x,z in q.exterior.coords],fill=1)
geos=[g for g in (area.geoms if hasattr(area,'geoms') else [area]) if g.geom_type=='Polygon' and g.area>12]
m=np.zeros((nz,nx),bool)
for g in geos:
    im=Image.new('1',(nx,nz),0);dr=ImageDraw.Draw(im);dr.polygon([((x-x0)/R,(z-z0)/R) for x,z in g.exterior.coords],fill=1)
    for h in g.interiors: dr.polygon([((x-x0)/R,(z-z0)/R) for x,z in h.coords],fill=0)
    m|=np.array(im)
dist=distance_transform_edt(m)*R
print('área a pé',m.sum()*R*R,time.time()-t0)
cand=np.argwhere((dist>.95));rng=np.random.default_rng(3);cand=cand[rng.random(len(cand))<.10]
TH=np.linspace(0,math.pi,36,endpoint=False);livre=np.ones_like(m)
def raio(i,j,th,lim=130):
    # quanto dá pra andar nesse rumo mantendo folga
    s=np.arange(1,lim)*1.0;X=(j+s*math.cos(th)/R).round().astype(int);Z=(i+s*math.sin(th)/R).round().astype(int)
    ok=(X>=0)&(X<nx)&(Z>=0)&(Z<nz);X=np.clip(X,0,nx-1);Z=np.clip(Z,0,nz-1);d=np.where(ok,dist[Z,X],0);bad=np.argmax(d<.75) if (d<.75).any() else lim-1
    return bad
cs=[]
for i,j in cand:
    best=(0,)
    for th in TH:
        a=raio(i,j,th,60);b=raio(i,j,th+math.pi,60)
        if a+b>best[0]: best=(a+b,th,a,b)
    cs.append((best[0]*min(3,dist[i,j])**.5,i,j,best))
cs.sort(key=lambda c:-c[0]);print('candidatos',len(cs),time.time()-t0)
linhas=[]
for sc,i,j,b in cs:
    if b[0]<13 or not livre[i,j]: continue
    l,th,a,c=b;s=np.arange(-c,a+1);X=np.clip((j+s*math.cos(th)/R).round().astype(int),0,nx-1);Z=np.clip((i+s*math.sin(th)/R).round().astype(int),0,nz-1)
    if livre[Z,X].mean()<.6: continue
    w=float(np.percentile(dist[Z,X],30));larg=min(3.2,max(.3,w-.55))
    px,pz=x0+(j+.5)*R-math.cos(th)*c,z0+(i+.5)*R-math.sin(th)*c
    linhas.append([round(px,2),round(pz,2),round(math.cos(th),4),round(math.sin(th),4),int(l),round(larg,2)])
    q=int(max(2,(larg+1.1)/R))
    for x,z in zip(X,Z): livre[max(0,z-q):z+q+1,max(0,x-q):x+q+1]=False
print('retas',len(linhas),'m',sum(l[4] for l in linhas),time.time()-t0)
json.dump(linhas,open('gente.json','w'))
im=Image.fromarray((np.clip(dist,0,6)*30).astype(np.uint8)).convert('RGB');dr=ImageDraw.Draw(im)
for x,z,ux,uz,l,w in linhas: dr.line([((x-x0)/R,(z-z0)/R),((x+ux*l-x0)/R,(z+uz*l-z0)/R)],fill=(255,120,40),width=2)
im.crop((600,600,1800,1600)).save('/tmp/gg.png')
