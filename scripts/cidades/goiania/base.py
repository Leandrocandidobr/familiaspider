# Goiânia em metros, com a Av. Goiás reta para o norte (-z) em x=0.
# Dados: OpenStreetMap (ODbL).
import json,math
D=json.load(open('goiania-osm.json'))['elements']
LAT,LON=-16.6799,-49.2563
KX=111320*math.cos(math.radians(LAT));KZ=110640
G=math.radians(16.86);CO,SI=math.cos(G),math.sin(G);DX,DZ=13.2,124.0
def cru(lat,lon):return ((lon-LON)*KX,-(lat-LAT)*KZ)
def pt(lat,lon):
    x,z=cru(lat,lon);x-=11;z-=91;return (x*CO-z*SI+DX,x*SI+z*CO+DZ)
def xz(g):return pt(g['lat'],g['lon'])
def linha(e):return [xz(p) for p in e.get('geometry',[]) if p]
# onde se joga, e até onde se desenha
JOGO=(-750,-1990,760,700);FORA=(-1300,-2520,1300,1240)
