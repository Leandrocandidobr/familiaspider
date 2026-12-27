import json,struct,os,numpy as np
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32};NC=dict(SCALAR=1,VEC2=2,VEC3=3,VEC4=4,MAT4=16)
class G:
    def __init__(s,f):
        b=open(f,'rb').read();s.dir=os.path.dirname(f)
        if b[:4]==b'glTF':
            n=struct.unpack('<I',b[12:16])[0];s.j=json.loads(b[20:20+n]);s.bin=[b[20+n+8:]]
        else:
            s.j=json.loads(b);s.bin=[open(os.path.join(s.dir,x['uri']),'rb').read() for x in s.j['buffers']]
    def acc(s,i):
        a=s.j['accessors'][i];v=s.j['bufferViews'][a['bufferView']];t=CT[a['componentType']];c=NC[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride',0);d=np.dtype(t);b=s.bin[v.get('buffer',0)]
        if st and st!=c*d.itemsize:
            r=np.stack([np.frombuffer(b,t,c,o+k*st) for k in range(a['count'])])
        else:r=np.frombuffer(b,t,a['count']*c,o).reshape(a['count'],c)
        if a.get('normalized'):r=r/np.iinfo(t).max
        return r[:,0] if c==1 else r
    def prims(s):
        for n in s.j['nodes']:
            if 'mesh' in n:
                for p in s.j['meshes'][n['mesh']]['primitives']:yield n,s.j['meshes'][n['mesh']]['name'],p
    def nodes(s):return s.j['nodes']
def quat(q):
    x,y,z,w=q;return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def world(g):
    N=g.nodes();par={c:i for i,n in enumerate(N) for c in n.get('children',[])}
    def loc(n):
        m=np.eye(4)
        if 'matrix' in n:return np.array(n['matrix']).reshape(4,4).T
        m[:3,:3]=quat(n.get('rotation',[0,0,0,1]))*np.array(n.get('scale',[1,1,1]));m[:3,3]=n.get('translation',[0,0,0]);return m
    W={}
    def w(i):
        if i not in W:W[i]=(w(par[i]) if i in par else np.eye(4))@loc(N[i])
        return W[i]
    for i in range(len(N)):w(i)
    return W,par
