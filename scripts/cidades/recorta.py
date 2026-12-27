import sys,glob,numpy as np
from PIL import Image,ImageFilter
from scipy import ndimage as nd
def recorta(base):
    a=np.array(Image.open(base+'-com.png').convert('RGB')).astype(int);b=np.array(Image.open(base+'-sem.png').convert('RGB')).astype(int)
    d=np.abs(a-b).max(2);m=d>10;m=nd.binary_closing(m,iterations=3);m=nd.binary_fill_holes(m);l,n=nd.label(m)
    if n: s=nd.sum(m,l,range(1,n+1));m=l==1+int(np.argmax(s))
    m=nd.binary_erosion(m,iterations=1);al=nd.gaussian_filter(m.astype(float),.8)
    im=Image.fromarray(np.dstack([a,(al*255)]).astype(np.uint8),'RGBA');return im.crop(im.getbbox())
if __name__=='__main__':
    L=sorted(f[:-8] for f in glob.glob('posters/*-com.png'));W=len(L);c=Image.new('RGB',(W*420,440),(240,200,40))
    for i,f in enumerate(L):
        im=recorta(f);im.save(f+'.png');im.thumbnail((400,420));c.paste(im,(i*420+10,10),im)
    c.save('/tmp/rec.jpg')
