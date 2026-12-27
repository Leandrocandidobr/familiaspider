# Lê os contornos da terra (world-atlas, land-10m, Natural Earth) e guarda os
# polígonos em polis.pkl, para o chao.py.
import json,pickle,numpy as np
t=json.load(open('wa/package/land-10m.json'));s=t['transform']['scale'];o=t['transform']['translate'];arcs=[]
for a in t['arcs']:
    x=y=0;p=[]
    for dx,dy in a:x+=dx;y+=dy;p.append((x*s[0]+o[0],y*s[1]+o[1]))
    arcs.append(np.array(p))
def anel(ids):
    out=[]
    for i in ids:
        a=arcs[i] if i>=0 else arcs[~i][::-1];out.append(a if not out else a[1:])
    return np.vstack(out)
pickle.dump([[anel(r) for r in P] for g in t['objects']['land']['geometries'] for P in (g['arcs'] if g['type']=='MultiPolygon' else [g['arcs']])],open('polis.pkl','wb'))
