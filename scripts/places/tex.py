import json,struct,io,sys
from PIL import Image
L=json.load(open('/home/claude/bistro/layers.json'));S=256
import numpy as np
out=Image.new('RGBA',(S*8,S*((len(L)+7)//8)))
def load(p):
    b=open(p,'rb').read();h=bytearray(b[:148]);dx10=h[84:88]==b'DX10';off=148 if dx10 else 128
    H,W=struct.unpack('<II',h[12:20]);f=bytes(h[84:88]);bpb=8 if f==b'DXT1' or (dx10 and struct.unpack('<I',h[128:132])[0] in(70,71,72)) else 16
    # walk down the mips to the first no larger than 512
    w,hh,o=W,H,off
    while max(w,hh)>512: o+=max(1,(w+3)//4)*max(1,(hh+3)//4)*bpb;w//=2;hh//=2
    n=max(1,(w+3)//4)*max(1,(hh+3)//4)*bpb;h2=h[:off];h2[12:20]=struct.pack('<II',hh,w);h2[20:24]=struct.pack('<I',n);h2[28:32]=struct.pack('<I',1)
    return Image.open(io.BytesIO(bytes(h2)+b[o:o+n])).convert('RGBA')
for i,u in enumerate(L):
    if 'lumberyard' in u.lower() or i==0: im=Image.new('RGBA',(S,S),(60,60,62,255))
    elif u[0]=='#': im=Image.new('RGBA',(S,S),tuple(int(x) for x in u[1:].split(','))+(255,))
    else:
        try: im=load('/home/claude/bistro/r/'+u)
        except Exception as e: print(u,e);im=Image.new('RGBA',(S,S),(128,120,110,255))
        im=im.resize((S,S),Image.LANCZOS)
    a=np.array(im);
    if a[...,3].min()>250 or a[...,3].max()<8: a[...,3]=255
    out.paste(Image.fromarray(a),(i%8*S,i//8*S))
out.save('/home/claude/bistro/sheet.webp',quality=80,method=5,exact=True);out.convert('RGB').save('/home/claude/bistro/sheet.png');print(out.size,len(L))
