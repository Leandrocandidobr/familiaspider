"""python3 folha.py PASTA : noel.png, robos.png, chefes.png, vivo.png and
novos.png of PASTA (cenas.js), cut and put side by side in art/arena/cartazes.webp."""
import os, sys
from PIL import Image, ImageEnhance
W, H = 400, 300
CORTES = {'noel': (.0, .03, .90, .93), 'robos': (.12, .12, .80, .98), 'chefes': (.02, .06, .98, .94), 'vivo': (.06, .10, .92, .96), 'novos': (.03, .24, .97, .94)}
folha = Image.new('RGB', (W * len(CORTES), H))
for i, (nome, corte) in enumerate(CORTES.items()):
    im = Image.open(os.path.join(sys.argv[1], nome + '.png')).convert('RGB')
    im = im.crop([int(v * im.size[k % 2]) for k, v in enumerate(corte)]).resize((W, H), Image.LANCZOS)
    folha.paste(ImageEnhance.Contrast(ImageEnhance.Color(im).enhance(1.08)).enhance(1.05), (i * W, 0))
folha.save(os.path.join(os.path.dirname(__file__), '../../art/arena/cartazes.webp'), quality=82, method=6)
