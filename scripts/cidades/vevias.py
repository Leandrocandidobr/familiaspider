import json,pickle,math,cairocffi as C
V=json.load(open('vias.json'));F,S=pickle.load(open('chao.pkl','rb'));P=pickle.load(open('dentro.pkl','rb'))
import sys
x0,z0,x1,z1=[float(v) for v in (sys.argv[1] if len(sys.argv)>1 else '-600,-600,600,520').split(',')];K=float(sys.argv[2]) if len(sys.argv)>2 else 1.3
W,H=int((x1-x0)*K),int((z1-z0)*K);im=C.ImageSurface(C.FORMAT_RGB24,W,H);c=C.Context(im);c.set_source_rgb(.62,.60,.57);c.paint();c.scale(K,K);c.translate(-x0,-z0)
cor={0:(.27,.28,.31),1:(.80,.77,.72),2:(.70,.70,.64),3:(.42,.60,.33),4:(.35,.6,.75),5:(.7,.55,.4),6:(.95,.82,.3),7:(1,1,1),8:(.98,.8,.2)}
for k,v,i in F:
    c.set_source_rgb(*cor[k])
    for t in range(0,len(i),3):
        a,b,d=v[i[t]],v[i[t+1]],v[i[t+2]];c.move_to(*a);c.line_to(*b);c.line_to(*d);c.close_path()
    c.fill()
c.set_source_rgb(.95,.94,.9);c.set_line_width(.3)
for s in S: c.move_to(s[0],s[1]);c.line_to(s[2],s[3])
c.stroke()
for f in V['f']:
    c.set_line_width(.5 if f['lig'] else .8);c.set_source_rgba(*((1,.5,.1,.7) if f['lig'] else (.2,.9,1,1) if f['g']<0 else ((1,.2,.3,1) if f['g']%2 else (.3,1,.3,1))))
    p=f['p'];c.move_to(*p[0]);[c.line_to(*q) for q in p[1:]];c.stroke()
    if not f['prox']: c.set_source_rgb(1,0,1);c.arc(*p[-1],2.5,0,7);c.fill()
c.set_source_rgba(.55,.45,.62,.55)
for q in P:
    for x,z,w,d,h in q[8]:
        c.save();c.translate(x,z);c.rotate(q[7]);c.rectangle(-w/2,-d/2,w,d);c.restore()
    c.fill()
im.write_to_png('/tmp/vv.png')
