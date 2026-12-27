# As placas de Shibuya: palavras de verdade em japonês, lojas inventadas.
# Uma folha só (2048 de largura) e um mapa de onde está cada uma.
import json, math, os, random, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter

F = '/home/claude/fontes/jp/ttf/'
NOTO = '/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc'
JP = dict(dela='dela-gothic-one', reggae='reggae-one', rock='rocknroll-one', potta='potta-one',
          pop='mochiy-pop-one', magic='yusei-magic', deco='kaisei-decol', ramp='rampart-one', min='shippori-mincho-b1')
SS = 3                      # desenha grande e reduz
_c = {}


def fonte(nome, t):
    k = (nome, t)
    if k not in _c:
        if nome == 'noto': _c[k] = ImageFont.truetype(NOTO, t, index=0)
        elif nome in ('anton', 'bungee'): _c[k] = ImageFont.truetype(F + nome + '-latin.ttf', t)
        else: _c[k] = ImageFont.truetype(F + JP[nome] + '-japanese.ttf', t)
    return _c[k]


def tem(nome, ch):
    f = fonte(nome, 40)
    try: return f.getmask(ch).getbbox() is not None
    except Exception: return False


def cor(c): return tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))


class Tela:
    def __init__(s, w, h, fundo):
        s.w, s.h = w * SS, h * SS
        s.im = Image.new('RGB', (s.w, s.h), cor(fundo)); s.d = ImageDraw.Draw(s.im)

    def r(s, x0, y0, x1, y1, c, raio=0):
        q = [x0 * s.w, y0 * s.h, x1 * s.w, y1 * s.h]
        s.d.rounded_rectangle(q, raio * s.h, fill=cor(c)) if raio else s.d.rectangle(q, fill=cor(c))

    def bola(s, x, y, r, c, ry=None):
        R = r * s.h; Ry = (ry or r) * s.h
        s.d.ellipse([x * s.w - R, y * s.h - Ry, x * s.w + R, y * s.h + Ry], fill=cor(c))

    def pol(s, pts, c): s.d.polygon([(x * s.w, y * s.h) for x, y in pts], fill=cor(c))

    def linha(s, pts, c, l): s.d.line([(x * s.w, y * s.h) for x, y in pts], fill=cor(c), width=int(l * s.h), joint='curve')

    def raios(s, x, y, c, n=16):
        for k in range(n):
            a = k * 2 * math.pi / n; b = a + math.pi / n; R = 3 * max(s.w, s.h)
            s.d.polygon([(x * s.w, y * s.h), (x * s.w + R * math.cos(a), y * s.h + R * math.sin(a)), (x * s.w + R * math.cos(b), y * s.h + R * math.sin(b))], fill=cor(c))

    def texto(s, t, x, y, larg, alt, c, f='noto', borda=None, eb=.08, giro=0, sombra=None):
        """uma linha dentro de larg x alt (frações), centrada em x, y"""
        W, H = larg * s.w, alt * s.h
        if any(not tem(f, ch) for ch in t if ch.strip()): f = 'noto'
        T = int(H * 1.0); ft = fonte(f, max(8, T)); b = ft.getbbox(t)
        k = min(1, H / max(1, b[3] - b[1]) * 1.0); T = max(8, int(T * k)); ft = fonte(f, T); b = ft.getbbox(t)
        w, h = b[2] - b[0], b[3] - b[1]; m = int(T * eb) + 2
        im = Image.new('RGBA', (w + 4 * m, h + 4 * m), (0, 0, 0, 0)); d = ImageDraw.Draw(im); p = (2 * m - b[0], 2 * m - b[1])
        if sombra: d.text((p[0] + m, p[1] + m), t, font=ft, fill=cor(sombra))
        if borda: d.text(p, t, font=ft, fill=cor(borda), stroke_width=m, stroke_fill=cor(borda))
        d.text(p, t, font=ft, fill=cor(c))
        if im.width > W: im = im.resize((max(1, int(W)), im.height), Image.LANCZOS)
        if giro: im = im.rotate(giro, expand=True, resample=Image.BICUBIC)
        s.im.paste(im, (int(x * s.w - im.width / 2), int(y * s.h - im.height / 2)), im)

    def pe(s, t, x, y0, y1, larg, c, f='noto', borda=None):
        """de cima para baixo"""
        n = len(t); H = (y1 - y0) / n
        for i, ch in enumerate(t):
            if ch in 'ー〜-':
                s.texto('｜', x, y0 + H * (i + .5), larg * .5, H * .8, c, 'noto', borda)
            else: s.texto(ch, x, y0 + H * (i + .5), larg, H * .86, c, f, borda)

    def cola(s, im, x, y, alt, larg=None):
        im = im.copy(); k = min(alt * s.h / im.height, (larg * s.w / im.width) if larg else 9e9)
        im = im.resize((max(1, int(im.width * k)), max(1, int(im.height * k))), Image.LANCZOS)
        s.im.paste(im, (int(x * s.w - im.width / 2), int(y * s.h - im.height / 2)), im)

    def fim(s): return s.im.resize((s.w // SS, s.h // SS), Image.LANCZOS)


# ---- os enfeites -----------------------------------------------------------------
def greca(t, y0, y1, c):
    # a barra da tigela de lámen
    H = (y1 - y0) * t.h; u = H; n = int(t.w / u) + 1; l = max(2, int(H * .15))
    for i in range(n):
        x = i * u; y = y0 * t.h
        t.d.line([(x + l, y + H), (x + l, y + l), (x + u - l, y + l), (x + u - l, y + H * .72), (x + u * .45, y + H * .72), (x + u * .45, y + H * .42)], fill=cor(c), width=l)


def onda(t, c, y=.72, a=.10, n=9):
    p = [(0, 1.2)] + [(i / 60, y + a * abs(math.sin(i / 60 * n * math.pi / 1))) for i in range(61)] + [(1, 1.2)]; t.pol(p, c)


def lanterna(t, x, y, r, c='#d8261c', txt=None):
    t.bola(x, y, r, c, r * 1.15)
    for k in (-.5, 0, .5): t.linha([(x - r * t.h / t.w * .9, y + k * r), (x + r * t.h / t.w * .9, y + k * r)], '#8f130c', r * .05)
    t.r(x - r * .5 * t.h / t.w, y - r * 1.3, x + r * .5 * t.h / t.w, y - r * 1.05, '#1a1613'); t.r(x - r * .5 * t.h / t.w, y + r * 1.05, x + r * .5 * t.h / t.w, y + r * 1.3, '#1a1613')
    if txt: t.texto(txt, x, y, 1.2 * r * t.h / t.w, r * 1.1, '#ffe9b0', 'min')


def estrela(t, x, y, r, c):
    p = []
    for k in range(10):
        a = k * math.pi / 5; q = r if k % 2 == 0 else r * .42; p.append((x + q * math.sin(a) * t.h / t.w, y - q * math.cos(a)))
    t.pol(p, c)


def flor(t, x, y, r, c, meio='#fff3c0'):
    for k in range(5): a = k * 1.2566; t.bola(x + r * .62 * math.sin(a) * t.h / t.w, y - r * .62 * math.cos(a), r * .46, c)
    t.bola(x, y, r * .26, meio)


def tigela(t, x, y, r):
    w = r * t.h / t.w
    t.pol([(x - w, y), (x + w, y), (x + w * .55, y + r * .85), (x - w * .55, y + r * .85)], '#d8261c'); t.bola(x, y, r * 1.0, '#f7e3b0', r * .24)
    for k in range(5): t.linha([(x - w * .6 + k * w * .28, y - r * .05), (x - w * .5 + k * w * .28, y + r * .12)], '#e0b050', r * .07)
    t.bola(x - w * .35, y - r * .02, r * .20, '#ffffff', r * .13); t.bola(x - w * .35, y - r * .02, r * .09, '#f49a1c', r * .06); t.r(x + w * .1, y - r * .16, x + w * .55, y + r * .10, '#1f3a24')
    for k in (-.4, 0, .4): t.linha([(x + k * w, y - r * .35), (x + k * w + w * .1, y - r * .55), (x + k * w - w * .05, y - r * .75)], '#ffffff', r * .06)


def polvo(t, x, y, r, c='#e2431c'):
    t.bola(x, y, r * .72, c, r * .80)
    for k in range(5): t.bola(x + (k - 2) * r * .34 * t.h / t.w, y + r * .74, r * .20, c)
    for s in (-1, 1): t.bola(x + s * r * .26 * t.h / t.w, y - r * .05, r * .15, '#ffffff'); t.bola(x + s * r * .26 * t.h / t.w, y - r * .03, r * .07, '#17120f')
    t.bola(x, y + r * .28, r * .13, '#8f1a08')


def gato(t, x, y, r, c='#ffffff'):
    k = t.h / t.w; t.bola(x, y, r, c, r * .88)
    for s in (-1, 1): t.pol([(x + s * r * .92 * k, y - r * .95), (x + s * r * .95 * k, y - r * .15), (x + s * r * .25 * k, y - r * .72)], c); t.bola(x + s * r * .38 * k, y - r * .05, r * .11, '#17120f', r * .17)
    t.bola(x, y + r * .20, r * .08, '#f08a9a')
    for s in (-1, 1): [t.linha([(x + s * r * .45 * k, y + r * (.2 + q)), (x + s * r * 1.15 * k, y + r * (.12 + q * 1.8))], '#17120f', r * .03) for q in (0, .12)]


def barbeiro(t, x0, x1):
    c = ['#d8261c', '#ffffff', '#1f4fa8', '#ffffff']; n = 14
    for k in range(-4, n + 4): t.pol([(x0, k / n), (x1, (k - 1.6) / n), (x1, (k - .6) / n), (x0, (k + 1) / n)], c[k % 4])


# ---- 6:1 -------------------------------------------------------------------------
def f61():
    L = []; N = lambda bg: Tela(384, 64, bg)
    def add(t): L.append(t.fim())
    t = N('#c8201a'); greca(t, .03, .17, '#ffd23a'); greca(t, .83, .97, '#ffd23a'); t.texto('ラーメン太陽', .56, .5, .74, .56, '#ffffff', 'dela', '#7a0f0a'); tigela(t, .10, .42, .24); add(t)
    t = N('#14305e'); onda(t, '#2f6fb0', .66, .12, 7); onda(t, '#e8f2f8', .84, .08, 11); t.texto('寿司さくら', .5, .44, .66, .60, '#ffffff', 'min', '#14305e'); flor(t, .08, .4, .22, '#f7a8c4'); flor(t, .92, .4, .22, '#f7a8c4'); add(t)
    t = N('#3a2215'); [t.r(0, k / 6, 1, k / 6 + .02, '#2a170d') for k in range(6)]; t.texto('居酒屋だるま', .5, .5, .62, .66, '#ffe6b0', 'magic'); lanterna(t, .09, .5, .30, txt='酒'); lanterna(t, .91, .5, .30, txt='宴'); add(t)
    t = N('#7a1fb8'); t.raios(.5, .5, '#9a35d8', 20); [estrela(t, x, y, .16, '#ffe14d') for x, y in ((.06, .3), (.13, .74), (.94, .3), (.87, .74))]; t.texto('カラオケスター', .5, .5, .68, .60, '#ffffff', 'rock', '#e81f8a', .10); add(t)
    t = N('#17110f'); t.pol([(0, 1), (0, .7), (.06, .35), (.10, .72), (.16, .28), (.21, .78), (.27, 1)], '#ff6a1f'); t.pol([(1, 1), (1, .7), (.94, .35), (.90, .72), (.84, .28), (.79, .78), (.73, 1)], '#ff6a1f'); t.texto('焼肉 炎', .5, .48, .50, .70, '#ffd23a', 'reggae', '#a81c08', .10); add(t)
    t = N('#1d3f78'); [t.r(k / 5 - .003, .55, k / 5 + .003, 1, '#0f2448') for k in range(1, 5)]; [t.texto(c, (k + .5) / 5, .52, .15, .66, '#ffffff', 'min') for k, c in enumerate('うどんそば')]; add(t)
    t = N('#ffd21f'); t.r(0, .82, 1, 1, '#d8261c'); t.texto('くすりのサクラ', .57, .42, .68, .56, '#d8261c', 'dela', '#ffffff', .07); t.r(.06, .12, .16, .72, '#1f8f4a', .1); t.texto('薬', .11, .42, .09, .46, '#ffffff', 'dela'); add(t)
    t = N('#f4f1e8'); t.r(0, 0, .16, 1, '#1f5fc4'); t.texto('本', .08, .5, .13, .74, '#ffffff', 'dela'); t.texto('マンガの森', .57, .5, .72, .60, '#1f5fc4', 'dela'); add(t)
    t = N('#1646b8'); t.raios(.12, .5, '#1f5ad8', 18); t.r(.03, .2, .19, .8, '#e2261c', .3); t.r(.065, .42, .115, .58, '#ffffff'); t.r(.083, .32, .097, .68, '#ffffff'); t.bola(.155, .42, .09, '#ffd23a'); t.bola(.170, .62, .09, '#5fe08a'); t.texto('ジョゼのゲーム', .60, .5, .72, .58, '#ffe14d', 'pop', '#0b1f5a', .10); add(t)
    t = N('#fbe0ec'); t.texto('ブルーナ美容室', .54, .5, .74, .56, '#c2307a', 'deco'); flor(t, .08, .5, .30, '#e85a9a', '#ffe9b0'); add(t)
    t = N('#17171a'); barbeiro(t, 0, .07); barbeiro(t, .93, 1); t.texto('理容レアンドロ', .5, .5, .78, .56, '#ffffff', 'dela'); add(t)
    t = N('#1f8f3a'); t.pol([(.02, .5), (.10, .08), (.18, .5), (.10, .92)], '#ffd21f'); t.bola(.10, .5, .22, '#1f3f9a'); t.texto('シュラスコ・ブラジル', .60, .5, .74, .52, '#ffe14d', 'dela', '#0c4a1c', .07); add(t)
    t = N('#ffffff'); t.r(0, 0, 1, .16, '#6a2fc4'); t.r(0, .84, 1, .92, '#f2a01c'); t.r(0, .92, 1, 1, '#1fa8a0'); t.texto('コンビニ まる ２４', .5, .5, .78, .50, '#4a1f9a', 'dela'); add(t)
    t = N('#4a2a1a'); t.bola(.09, .52, .30, '#f4e6cc'); t.bola(.09, .52, .22, '#7a4a24'); t.linha([(.07, .52), (.09, .44), (.11, .52)], '#f4e6cc', .05); t.texto('喫茶ゴイアニア', .58, .5, .72, .56, '#ffe6c0', 'deco'); add(t)
    t = N('#f28a1c'); polvo(t, .09, .46, .34); t.texto('たこ焼きプク', .58, .5, .70, .60, '#ffffff', 'potta', '#8f2208', .09); add(t)
    t = N('#e8b21f'); [t.r(k / 24, 0, k / 24 + .021, .13, '#1f7a7a') for k in range(24)]; [t.r(k / 24, .87, k / 24 + .021, 1, '#1f7a7a') for k in range(24)]; t.texto('古着レトロ', .5, .5, .70, .58, '#a82a1c', 'ramp' if False else 'reggae', '#fff3d0', .08); add(t)
    t = N('#141418'); t.bola(.11, .5, .42, '#2b2b32'); [t.bola(.11, .5, r, c) for r, c in ((.36, '#17171b'), (.29, '#2b2b32'), (.17, '#e2261c'), (.04, '#141418'))]; t.texto('レコード盤屋', .59, .5, .72, .56, '#7fe0f0', 'rock'); add(t)
    t = N('#e2261c'); t.r(0, .86, 1, 1, '#ffe11f'); t.texto('電器のミライ', .5, .44, .76, .62, '#ffe11f', 'dela', '#7a0f0a', .08); add(t)
    t = N('#1f6fe0'); cs = ['#ffe14d', '#ff7a5a', '#8ff08a', '#ffffff', '#ffb0e0']; [t.texto(c, .09 + .117 * k, .5 + .06 * (-1) ** k, .12, .62, cs[k % 5], 'pop', '#0f2f7a', .09) for k, c in enumerate('おもちゃジョゼ')]; estrela(t, .93, .5, .36, '#ffe14d'); add(t)
    t = N('#101c3a'); t.bola(.10, .5, .34, '#ffd98a'); t.bola(.125, .42, .30, '#101c3a'); t.texto('ホテル月光', .57, .5, .62, .56, '#ffe9b0', 'min'); add(t)
    t = N('#dff0d0'); [flor(t, x, y, .24, c) for x, y, c in ((.06, .35, '#f2618f'), (.13, .72, '#f7b21f'), (.94, .35, '#8a5ad8'), (.87, .72, '#f2618f'))]; t.texto('はなや みどり', .5, .5, .68, .58, '#1f6a34', 'pop'); add(t)
    t = N('#f2f2ee'); t.pol([(0, 0), (.12, 0), (.05, 1), (0, 1)], '#e2261c'); t.pol([(1, 0), (.95, 0), (.88, 1), (1, 1)], '#e2261c'); t.texto('スニーカー通り', .5, .5, .76, .56, '#17171a', 'dela'); add(t)
    t = N('#e87a1c'); t.bola(.09, .5, .30, '#8f8f9a'); t.bola(.055, .42, .20, '#a4a4b0'); t.linha([(.11, .55), (.14, .72), (.15, .90)], '#8f8f9a', .12); t.bola(.095, .44, .04, '#17120f'); t.texto('カレーのぞう', .58, .5, .70, .60, '#4a1f0a', 'pop', '#ffe6a0', .08); add(t)
    t = N('#ffcf1f'); greca(t, .02, .13, '#c8201a'); t.texto('餃子の王さま', .5, .56, .74, .60, '#c8201a', 'dela', '#ffffff', .07); add(t)
    return L


def simples(w, h, palavras, vert=False):
    L = []
    for i, (txt, bg, fg, f, b, extra) in enumerate(palavras):
        t = Tela(w, h, bg)
        if extra == 'moldura': m = .05; t.r(m * h / w if w > h else m, m if w > h else m * w / h, 1 - (m * h / w if w > h else m), 1 - (m if w > h else m * w / h), fg); q = .09; t.r(q * h / w if w > h else q, q if w > h else q * w / h, 1 - (q * h / w if w > h else q), 1 - (q if w > h else q * w / h), bg)
        if extra == 'faixa': t.r(0, .84, 1, 1, b or fg)
        if extra == 'topo': t.r(0, 0, 1, .10 if vert else .16, b or fg)
        if extra == 'raio': t.raios(.5, .5, b, 18)
        if extra == 'sol': t.bola(.5, .5, .42 if not vert else .42 * w / h, b)
        bb = b if extra in (None, 'moldura') else None
        if vert:
            y0, y1 = (.13, .97) if extra == 'topo' else (.04, .81) if extra == 'faixa' else (.05, .95)
            t.pe(txt, .5, y0, y1, .86, fg, f, bb)
        else: t.texto(txt, .5, .44 if extra == 'faixa' else .56 if extra == 'topo' else .5, .86, .62, fg, f, bb)
        L.append(t.fim())
    return L


W41 = [('寿司', '#14305e', '#ffffff', 'min', None, 'moldura'), ('ラーメン', '#ffd21f', '#c8201a', 'dela', '#ffffff', None), ('牛丼', '#f2801c', '#ffffff', 'dela', '#7a2a08', None), ('天ぷら', '#f4ead2', '#5a2f12', 'min', None, 'moldura'),
       ('とんかつ', '#2a170d', '#ffd98a', 'magic', None, None), ('珈琲', '#3a1f10', '#f4dcb0', 'deco', None, 'moldura'), ('パン', '#ffe9c0', '#a8521c', 'pop', None, None), ('ケーキ', '#ffd6e4', '#c2307a', 'pop', '#ffffff', None),
       ('アイス', '#4fc0e8', '#ffffff', 'pop', '#1f6fa8', None), ('お弁当', '#1f8f4a', '#ffffff', 'dela', '#0c4a24', None), ('めがね', '#ffffff', '#1f4fa8', 'pop', '#e2261c', 'faixa'), ('時計', '#17171a', '#e8c25a', 'min', None, 'moldura'),
       ('写真', '#1f1f24', '#7fe0f0', 'rock', None, None), ('文房具', '#1f6fc4', '#ffffff', 'dela', '#ffd21f', 'faixa'), ('楽器', '#7a1f2a', '#ffe6b0', 'deco', None, 'moldura'), ('歯科', '#e8f6fa', '#1f7fa8', 'rock', '#4fc0d8', 'faixa'),
       ('旅行', '#ff5a3a', '#ffffff', 'rock', '#a8240c', None), ('宝くじ', '#ffe11f', '#c2207a', 'pop', '#ffffff', None), ('スマホ', '#101c3a', '#3fe0d0', 'dela', None, None), ('自転車', '#2f9a5a', '#ffffff', 'rock', '#ffe14d', 'faixa'),
       ('百円', '#ff4f8a', '#ffffff', 'dela', '#8f1244', None), ('映画', '#0f0f14', '#ff4a4a', 'dela', None, 'moldura'), ('学習塾', '#ffffff', '#c8201a', 'noto', '#1f4fa8', 'faixa'), ('くすり', '#1f9a5a', '#ffffff', 'pop', '#0c5a30', None)]
W25 = [('酒', '#17120f', '#ffd23a', 'magic', None, 'moldura'), ('本', '#1f5fc4', '#ffffff', 'dela', None, None), ('靴', '#e2261c', '#ffffff', 'dela', None, None), ('花', '#f7b8d0', '#a81f5a', 'deco', None, None), ('鍵', '#ffd21f', '#17171a', 'dela', None, None),
       ('ゆ', '#1f4f9a', '#ffffff', 'min', None, 'moldura'), ('お茶', '#2f7a3a', '#f4f1d0', 'min', None, None), ('米', '#f4ead2', '#a83a1c', 'magic', None, 'moldura'), ('魚', '#1f7fa8', '#ffffff', 'magic', None, None), ('肉', '#a81c1c', '#ffe6c0', 'reggae', None, None),
       ('服', '#2b2d33', '#ffffff', 'rock', None, None), ('犬猫', '#7fd0e8', '#ffffff', 'pop', '#1f6f9a', None)]
P5 = [('カラオケ', '#e81f8a', '#ffffff', 'dela', '#7a0a48', None), ('ラーメン', '#c8201a', '#ffe14d', 'dela', '#6a0a06', None), ('居酒屋', '#17120f', '#ffb81f', 'magic', None, 'moldura'), ('焼き鳥', '#8e1b14', '#ffffff', 'magic', '#ffd23a', 'topo'),
      ('寿司処', '#14305e', '#ffffff', 'min', None, 'moldura'), ('将棋クラブ', '#e8d2a0', '#2a170d', 'min', None, 'moldura'), ('ゲーム', '#1f3fd8', '#5fffd0', 'dela', '#0a1450', None), ('歯医者', '#ffffff', '#1f7fc4', 'noto', '#1f7fc4', 'topo'),
      ('学習塾', '#ffe11f', '#1f3f9a', 'noto', None, None), ('英会話', '#1f8f4a', '#ffffff', 'noto', '#ffd21f', 'topo'), ('美容室', '#f4d0e0', '#8a1f52', 'deco', None, None), ('喫茶店', '#4a2a1a', '#ffe6c0', 'deco', None, 'moldura'),
      ('中華料理', '#c8201a', '#ffffff', 'reggae', '#ffd23a', 'topo'), ('焼肉', '#17110f', '#ff7a2a', 'reggae', None, 'moldura'), ('お好み焼き', '#f2a01c', '#7a1f08', 'potta', None, None), ('たこ焼き', '#ff5a2a', '#ffffff', 'potta', '#8f1a08', None),
      ('うなぎ', '#2a1a10', '#f4dcb0', 'magic', None, None), ('そば処', '#1d3f78', '#ffffff', 'min', None, None), ('ホテル', '#101c3a', '#ffd98a', 'noto', None, 'moldura'), ('古本市場', '#f4f1e8', '#a83a1c', 'dela', '#a83a1c', 'topo'),
      ('写真館', '#2b2d33', '#ffffff', 'rock', '#4fc0e8', 'topo'), ('占いの館', '#4a1f7a', '#ffe14d', 'deco', None, None), ('薬局', '#1f9a5a', '#ffffff', 'dela', None, None), ('ボウリング', '#1f6fc4', '#ffffff', 'dela', '#0f2f6a', None),
      ('卓球', '#0f7a6a', '#ffffff', 'rock', '#ffb81f', 'topo'), ('映画館', '#0f0f14', '#ffffff', 'dela', '#e2261c', 'topo'), ('漫画喫茶', '#ffd21f', '#17171a', 'pop', None, None), ('餃子', '#ffcf1f', '#c8201a', 'dela', None, None),
      ('ステーキ', '#5a1a12', '#ffe6b0', 'dela', None, None), ('音楽教室', '#ffffff', '#7a2fc4', 'rock', '#7a2fc4', 'topo'), ('ブラジル', '#1f8f3a', '#ffe11f', 'dela', '#0c4a1c', None), ('ジョゼ', '#1646b8', '#ffe14d', 'pop', '#0a1a5a', None)]
P3 = [(c, bg, fg, f, b, e) for c, bg, fg, f, b, e in [
    ('酒場', '#17120f', '#ffb81f', 'magic', None, 'moldura'), ('寿司', '#ffffff', '#c8201a', 'min', None, 'moldura'), ('本', '#1f5fc4', '#ffffff', 'dela', None, None), ('鍋', '#8e1b14', '#ffe6b0', 'magic', None, None), ('串', '#ffd21f', '#8e1b14', 'magic', None, None), ('お茶', '#2f7a3a', '#f4f1d0', 'min', None, None),
    ('歯', '#e8f6fa', '#1f7fa8', 'noto', None, 'moldura'), ('薬', '#ffffff', '#1f9a5a', 'dela', '#1f9a5a', 'topo'), ('靴', '#e2261c', '#ffffff', 'dela', None, None), ('珈琲', '#3a1f10', '#f4dcb0', 'deco', None, None), ('酒', '#d8261c', '#ffffff', 'magic', None, None), ('麺', '#ffcf1f', '#c8201a', 'dela', None, None),
    ('肉', '#17110f', '#ff5a3a', 'reggae', None, 'moldura'), ('天丼', '#f2801c', '#ffffff', 'dela', None, None), ('花', '#f7b8d0', '#a81f5a', 'deco', None, None), ('服', '#2b2d33', '#ffffff', 'rock', None, None), ('鍵', '#ffe11f', '#17171a', 'dela', None, None), ('旅', '#1f8fc4', '#ffffff', 'reggae', None, None),
    ('ゆ', '#1f4f9a', '#ffffff', 'min', None, 'sol' if False else None), ('祭', '#d8261c', '#ffffff', 'reggae', '#a80f08', 'sol'), ('福', '#c8201a', '#ffd23a', 'min', None, 'moldura'), ('猫', '#ffb0d0', '#5a1f3a', 'pop', None, None), ('龍', '#0f4a3a', '#ffd23a', 'reggae', None, None), ('虎', '#f2a01c', '#17110f', 'reggae', None, None),
    ('夢', '#5a2fc4', '#ffffff', 'reggae', None, None), ('星', '#101c4a', '#ffe14d', 'rock', None, None), ('力', '#17171a', '#ff4a2a', 'reggae', None, None), ('王', '#ffd21f', '#7a1f9a', 'dela', None, None), ('カニ', '#d8361c', '#ffffff', 'pop', None, None), ('丼', '#1d3f78', '#ffffff', 'magic', None, None), ('餅', '#f7e6ee', '#c2307a', 'deco', None, None), ('匠', '#2a170d', '#e8c25a', 'min', None, 'moldura')]]


def bandeiras():
    # 1:6,5
    L = []; w, h = 64, 416; N = lambda bg: Tela(w, h, bg); k = w / h
    t = N('#d8261c'); t.pe('大売出し', .5, .10, .90, .9, '#ffffff', 'dela', '#7a0f0a'); t.r(0, 0, 1, .05, '#ffd23a'); t.r(0, .95, 1, 1, '#ffd23a'); L.append(t.fim())
    t = N('#1f6fc4'); t.pe('夏まつり', .5, .22, .92, .9, '#ffffff', 'reggae'); t.bola(.5, .11, .055, '#ffd23a'); L.append(t.fim())
    t = N('#ffd6e4'); [flor(t, x, y, .035, '#f2618f') for x, y in ((.3, .06), (.7, .10), (.35, .15), (.65, .90), (.3, .95))]; t.pe('さくら祭', .5, .20, .86, .86, '#c2307a', 'deco'); L.append(t.fim())
    t = N('#101c3a'); t.pe('東京渋谷', .5, .06, .80, .9, '#ffffff', 'dela'); [estrela(t, .5, .85 + .05 * i, .022, '#ffe14d') for i in range(3)]; L.append(t.fim())
    t = N('#1f8f3a'); t.pol([(.5, .02), (.95, .09), (.5, .16), (.05, .09)], '#ffd21f'); t.bola(.5, .09, .035, '#1f3f9a'); t.pe('ブラジル祭', .5, .19, .97, .84, '#ffffff', 'dela', '#0c4a1c'); L.append(t.fim())
    t = N('#ffe11f'); t.pe('新発売!!', .5, .05, .95, .88, '#17171a', 'dela'); L.append(t.fim())
    t = N('#7a1fb8'); t.pe('家族英雄', .5, .20, .96, .9, '#ffe14d', 'reggae', '#3a0a5a'); estrela(t, .5, .10, .06, '#ffffff'); L.append(t.fim())
    t = N('#17171a'); t.pe('音楽の夜', .5, .05, .95, .88, '#3fe0f0', 'rock'); L.append(t.fim())
    return L


def publicas():
    # 4:1, as da cidade
    L = []
    for txt, bg, fg, f, b in [('渋谷駅', '#1f3f7a', '#ffffff', 'noto', '#f2c21f'), ('地下鉄', '#1f6fc4', '#ffffff', 'noto', '#ffffff'), ('交番', '#ffffff', '#17171a', 'noto', '#d8261c'), ('出口', '#f2c21f', '#17171a', 'noto', '#17171a'), ('入口', '#1f8f4a', '#ffffff', 'noto', '#ffffff'), ('家族基地', '#1d3f78', '#ffffff', 'dela', '#f2c21f'), ('ブラジル広場', '#1f8f3a', '#ffe11f', 'dela', '#1f3f9a'), ('神社', '#8e1b14', '#ffe6b0', 'min', '#ffd23a')]:
        t = Tela(256, 64, bg); t.r(0, .86, 1, 1, b); t.texto(txt, .5, .44, .84, .60, fg, f); L.append(t.fim())
    return L


def heroi(n):
    p = '/home/claude/shibuya/posters/' + n + '.png'
    return Image.open(p).convert('RGBA') if os.path.exists(p) else None


def capivara(t, x, y, r):
    k = t.h / t.w; m = '#a8703c'
    t.bola(x + r * .55 * k, y + r * .35, r * .95, m, r * .62); t.bola(x - r * .45 * k, y - r * .05, r * .55, '#b57c46', r * .48); t.bola(x - r * .85 * k, y + r * .10, r * .30, '#8a5830', r * .28)
    for s in (0, .42): t.bola(x - (r * .55 - s * r) * k, y - r * .52, r * .12, m)
    t.bola(x - r * .48 * k, y - r * .12, r * .07, '#17120f'); [t.r(x + q * r * k, y + r * .80, x + (q + .20) * r * k, y + r * 1.05, '#8a5830') for q in (-.1, .35, .85, 1.15)]
    t.bola(x - r * .40 * k, y - r * .62, r * .17, '#f28a1c'); t.r(x - r * .43 * k, y - r * .84, x - r * .37 * k, y - r * .74, '#2f7a3a')


def cartazes(w, h, n0=0):
    """cartazes: mais largos (w>h) ou em pé"""
    L = []; deitado = w > h; N = lambda bg: Tela(w, h, bg)
    def H(t, nome, x, y, alt, larg=None):
        im = heroi(nome)
        if im: t.cola(im, x, y, alt, larg)
    if deitado:
        t = N('#e2261c'); t.raios(.72, .55, '#f04a2a', 22); H(t, 'jose-corda-queda', .74, .52, .98, .5); t.texto('ジョゼ', .30, .36, .52, .34, '#ffffff', 'dela', '#5a0a06', .09); t.texto('参上!', .30, .72, .44, .24, '#ffe14d', 'reggae', '#5a0a06', .09); L.append(t.fim())
        t = N('#f2f0ea'); t.raios(.28, .55, '#fbd6e6', 22); H(t, 'bruna-corda-queda', .28, .52, .98, .5); t.texto('ブルーナ', .70, .36, .54, .30, '#c2307a', 'dela', '#ffffff', .08); t.texto('最強の母', .70, .70, .50, .20, '#17171a', 'reggae'); L.append(t.fim())
        t = N('#17171a'); t.raios(.72, .55, '#2a2a32', 22); H(t, 'leandro-corda-queda', .73, .52, .98, .5); t.texto('レアンドロ', .31, .36, .56, .27, '#ffffff', 'dela', '#c8201a', .08); t.texto('夜の守り', .31, .70, .46, .20, '#ff5a3a', 'reggae'); L.append(t.fim())
        t = N('#ff9a1f'); t.raios(.5, .5, '#ffc02f', 24); H(t, 'leandro-voador-voo', .66, .5, 1.0, .7); t.texto('太陽キャプテン', .34, .24, .60, .22, '#ffffff', 'dela', '#a8380c', .09); t.texto('空へ!', .22, .74, .34, .30, '#ffffff', 'reggae', '#a8380c', .09); L.append(t.fim())
        t = N('#ffcf5a'); tigela(t, .5, .52, .36); t.texto('あつあつ', .20, .24, .32, .20, '#c8201a', 'potta', '#ffffff', .08); t.texto('ラーメン', .80, .24, .34, .20, '#c8201a', 'potta', '#ffffff', .08); L.append(t.fim())
        t = N('#7fd8f0'); [t.bola(.5, y, r, c) for y, r, c in ((.30, .17, '#ffb0d0'), (.44, .19, '#fff3d0'), (.58, .20, '#a8e6b0'))]; t.pol([(.36, .62), (.64, .62), (.5, 1.02)], '#e0a050'); t.texto('アイス', .20, .5, .32, .30, '#ffffff', 'pop', '#1f7fb8', .10); t.texto('ひんやり', .81, .5, .34, .22, '#ffffff', 'pop', '#1f7fb8', .10); L.append(t.fim())
        t = N('#1d1f4a'); t.r(.36, .20, .64, .62, '#9aa4b0', .08); t.r(.40, .28, .60, .42, '#17171a', .05); [t.bola(x, .35, .05, '#ff3a2a') for x in (.44, .56)]; t.r(.42, .50, .58, .55, '#17171a'); t.r(.47, .10, .53, .20, '#9aa4b0'); t.bola(.5, .09, .035, '#ff3a2a'); t.r(.30, .66, .70, 1, '#7a8490', .05); t.texto('ロボット', .16, .30, .28, .20, '#ffe14d', 'dela'); t.texto('襲来!', .84, .30, .26, .24, '#ff5a3a', 'reggae'); L.append(t.fim())
        t = N('#0a2a2a'); [t.bola(random.random(), random.random(), .008, '#ffffff') for _ in range(40)]; t.bola(.5, .40, .26, '#7fe04a', .22); [t.bola(x, .40, .08, '#0a1a10', .11) for x in (.43, .57)]; t.bola(.5, .56, .13, '#6acf3a', .11); t.texto('宇宙人?', .5, .82, .60, .24, '#8ff05a', 'dela'); L.append(t.fim())
        t = N('#1fb0e0'); [t.bola(random.random(), random.random(), .012 + .03 * random.random(), '#7fdcf4') for _ in range(40)]; t.r(.42, .16, .58, .92, '#e2261c', .06); t.r(.42, .40, .58, .66, '#ffffff'); t.texto('シュワ', .5, .53, .14, .14, '#e2261c', 'pop'); t.texto('しゅわしゅわ', .21, .3, .36, .18, '#ffffff', 'pop', '#0f5f9a', .10); t.texto('ソーダ', .80, .5, .34, .28, '#ffffff', 'pop', '#0f5f9a', .10); L.append(t.fim())
        t = N('#f4e0f0'); gato(t, .5, .50, .34); t.texto('ねこカフェ', .5, .90, .60, .16, '#8a3a7a', 'pop'); t.texto('にゃ〜', .17, .28, .24, .20, '#f2618f', 'potta'); L.append(t.fim())
        t = N('#7fc8f0'); t.bola(.76, .26, .13, '#e2261c'); t.pol([(.08, 1), (.44, .20), (.56, .20), (.92, 1)], '#3f6fb0'); t.pol([(.34, .42), (.44, .20), (.56, .20), (.66, .42), (.58, .36), (.52, .46), (.46, .36), (.40, .46)], '#ffffff'); t.texto('旅に出よう', .5, .84, .70, .20, '#ffffff', 'reggae', '#1f3f7a', .10); L.append(t.fim())
        t = N('#1a0f4a'); [t.r(k / 16, 1 - .1 * (1 + (k * 7) % 6), k / 16 + .05, 1, ['#ff4a8a', '#ffb81f', '#3fe0d0', '#7a5aff'][k % 4]) for k in range(16)]; t.texto('レベルアップ!', .5, .30, .84, .28, '#ffe14d', 'dela', '#e81f8a', .10); L.append(t.fim())
        t = N('#cfe8b0'); t.r(0, .74, 1, 1, '#7fb84a'); t.bola(.5, .80, .40, '#5fb0d8', .10); capivara(t, .47, .50, .26); t.texto('カピバラ温泉', .5, .14, .70, .18, '#2f6a34', 'pop', '#ffffff', .08); L.append(t.fim())
        t = N('#f7f3e8'); [(t.bola(.18 + .16 * k, .60, .075, '#ffffff', .10), t.bola(.18 + .16 * k, .48, .085, c, .075)) for k, c in enumerate(('#ff7a4a', '#e2342a', '#ffb060', '#ff9a7a', '#f7d24a'))]; [t.r(.115 + .16 * k, .52, .245 + .16 * k, .74, '#ffffff', .05) for k in range(5)]; [t.r(.11 + .16 * k, .42, .25 + .16 * k, .54, c, .05) for k, c in enumerate(('#ff7a4a', '#e2342a', '#ffb060', '#ff9a7a', '#f7d24a'))]; t.texto('まわる寿司', .5, .20, .64, .22, '#14305e', 'dela'); L.append(t.fim())
        t = N('#2a1a5a'); H(t, 'leandro-forte-busto', .5, .56, 1.0, .5); t.texto('シェイプ', .19, .22, .34, .20, '#ffffff', 'dela', '#8a2fd8', .1); t.texto('怪力', .82, .30, .26, .30, '#ffe14d', 'reggae', '#8a2fd8', .1); L.append(t.fim())
        t = N('#1f6fe0'); [t.r(0, .12 * k, 1, .12 * k + .03, '#3f8ff0') for k in range(9)]; H(t, 'bruna-veloz-corre', .5, .5, .98, .55); t.texto('速い!', .18, .30, .28, .28, '#ffe14d', 'reggae', '#0f2f7a', .1); t.texto('もっと!', .83, .74, .28, .22, '#ffffff', 'reggae', '#0f2f7a', .1); L.append(t.fim())
        t = N('#ffd23a'); t.raios(.5, .5, '#ffe06a', 24); H(t, 'miguel-corda-busto', .27, .62, .86, .52); H(t, 'hicaro-corda-busto', .73, .62, .86, .52); t.texto('なかまたち', .5, .13, .66, .20, '#e2261c', 'dela', '#ffffff', .08); L.append(t.fim())
        t = N('#0f3f9a'); t.raios(.5, .62, '#1f55c0', 24); H(t, 'leandro-corda-busto', .23, .62, .86, .50); H(t, 'bruna-corda-busto', .78, .62, .84, .50); H(t, 'jose-corda-busto', .5, .72, .70, .44); t.texto('家族スパイダー', .5, .13, .88, .22, '#ffe14d', 'dela', '#7a0f0a', .10); L.append(t.fim())
    else:
        t = N('#1646b8'); t.raios(.5, .6, '#1f5ad8', 20); H(t, 'jose-voador-voo', .5, .58, .66, .92); t.texto('空とぶ', .5, .10, .8, .10, '#ffffff', 'dela', '#0a1a5a', .1); t.texto('ジョゼ', .5, .22, .86, .13, '#ffe14d', 'dela', '#0a1a5a', .1); L.append(t.fim())
        t = N('#ffd6e4'); [flor(t, random.random(), random.random(), .05, '#f7a8c4') for _ in range(14)]; H(t, 'bruna-corda-busto', .46, .70, .70, 1.25); t.pe('美しい', .84, .05, .42, .2, '#c2307a', 'deco'); L.append(t.fim())
        t = N('#17110f'); t.pe('焼肉食べ放題', .5, .04, .72, .8, '#ffb81f', 'reggae'); t.pol([(0, 1), (0, .86), (.15, .74), (.28, .88), (.42, .72), (.58, .88), (.72, .74), (.86, .88), (1, .78), (1, 1)], '#ff5a1f'); L.append(t.fim())
        t = N('#1fb0a0'); t.texto('夏', .5, .20, .8, .28, '#ffffff', 'reggae'); p = [(.5 + .42 * math.cos(a * math.pi / 30), .50 + .42 * math.sin(a * math.pi / 30) * t.w / t.h) for a in range(31)]; t.pol(p, '#1f7a3a'); t.pol([(.5 + (x - .5) * .86, .50 + (y - .50) * .86) for x, y in p], '#f2f0d8'); t.pol([(.5 + (x - .5) * .78, .50 + (y - .50) * .78) for x, y in p], '#e2342a'); [t.bola(.5 + .22 * math.cos(a), .52 + .22 * math.sin(a) * t.w / t.h, .011, '#17120f') for a in (.35, .95, 1.57, 2.2, 2.8)]; t.texto('すいか', .5, .88, .8, .14, '#ffffff', 'pop', '#0c5a50', .1); L.append(t.fim())
        t = N('#f7c21f'); H(t, 'leandro-corda-busto', .5, .66, .70, 1.25); t.texto('男の', .5, .10, .6, .11, '#17171a', 'dela'); t.texto('理容', .5, .24, .8, .15, '#c8201a', 'dela', '#ffffff', .07); L.append(t.fim())
        t = N('#2a0f5a'); [t.bola(.5, .5, r, c) for r, c in ((.36, '#e81f8a'), (.29, '#ffb81f'), (.22, '#3fe0d0'), (.15, '#2a0f5a'))]; t.pe('音楽', .5, .37, .63, .4, '#ffffff', 'reggae'); t.texto('毎晩!', .5, .92, .8, .11, '#ffe14d', 'dela'); L.append(t.fim())
    return L


def telhados():
    # 2,2:1, em cima dos prédios
    L = []; w, h = 352, 160; N = lambda bg: Tela(w, h, bg)
    t = N('#c8201a'); t.texto('渋谷', .5, .5, .80, .80, '#ffffff', 'dela', '#7a0f0a', .06); L.append(t.fim())
    t = N('#0f1f5a'); t.texto('家族', .28, .5, .44, .66, '#ffe14d', 'dela'); t.texto('スパイダー', .70, .5, .50, .40, '#ff5a4a', 'dela'); L.append(t.fim())
    t = N('#ffffff'); t.texto('東京電波', .5, .44, .86, .52, '#1f5fc4', 'dela'); t.r(0, .84, 1, 1, '#1f5fc4'); L.append(t.fim())
    t = N('#17171a'); t.texto('月光ビール' if False else '月光ソーダ', .5, .5, .86, .50, '#ffd98a', 'min'); L.append(t.fim())
    t = N('#ffd21f'); t.texto('のびのび体操', .5, .42, .88, .44, '#e2261c', 'pop'); t.texto('毎朝六時', .5, .80, .5, .20, '#17171a', 'noto'); L.append(t.fim())
    t = N('#1f9a5a'); t.texto('みどり生命' if False else 'みどり号', .5, .5, .82, .56, '#ffffff', 'rock'); L.append(t.fim())
    t = N('#e81f8a'); [estrela(t, x, y, .12, '#ffe14d') for x, y in ((.08, .2), (.92, .2), (.08, .8), (.92, .8))]; t.texto('カラオケ', .5, .5, .76, .54, '#ffffff', 'dela', '#7a0a48', .08); L.append(t.fim())
    t = N('#1f8f3a'); t.pol([(.02, .5), (.20, .10), (.38, .5), (.20, .90)], '#ffd21f'); t.bola(.20, .5, .20, '#1f3f9a'); t.texto('ゴイアニア', .69, .38, .56, .34, '#ffffff', 'dela'); t.texto('珈琲', .69, .76, .40, .28, '#ffe14d', 'dela'); L.append(t.fim())
    t = N('#6a2fc4'); t.texto('ロボ体験館', .5, .5, .86, .48, '#7fffe0', 'dela'); L.append(t.fim())
    t = N('#f2801c'); polvo(t, .17, .46, .30); t.texto('たこ焼き', .64, .5, .64, .50, '#ffffff', 'potta', '#8f1a08', .09); L.append(t.fim())
    return L


def titulos():
    # 6:1, o nome do prédio: letras claras em fundo sóbrio
    L = []
    for txt, bg, fg, f in [('渋谷第一ビル', '#4a4d52', '#ffffff', 'noto'), ('桜丘会館', '#5a3a2a', '#ffe6c0', 'min'), ('新星タワー', '#1f3a5a', '#ffffff', 'rock'), ('道玄坂プラザ', '#2b2d33', '#ffd98a', 'noto'), ('宇田川ビル', '#e8e4d8', '#2b2d33', 'noto'), ('青空ホテル', '#1f6fa8', '#ffffff', 'deco'), ('宮益デパート', '#a8241c', '#ffffff', 'min'), ('渋谷未来館', '#ffffff', '#1f7a6a', 'dela')]:
        t = Tela(384, 64, bg); t.texto(txt, .5, .5, .86, .66, fg, f); L.append(t.fim())
    return L


def teloes():
    # 512 x 320, para os telões que mudam de imagem
    L = []; w, h = 512, 320; N = lambda bg: Tela(w, h, bg)
    def H(t, nome, x, y, alt, larg=None):
        im = heroi(nome)
        if im: t.cola(im, x, y, alt, larg)
    t = N('#0f3f9a'); t.raios(.5, .66, '#1f55c0', 26); H(t, 'leandro-corda-busto', .23, .64, .86, .50); H(t, 'bruna-corda-busto', .78, .64, .84, .50); H(t, 'jose-corda-busto', .5, .74, .70, .44); t.texto('家族スパイダー', .5, .12, .88, .20, '#ffe14d', 'dela', '#7a0f0a', .10); L.append(t.fim())
    t = N('#e2261c'); t.raios(.70, .55, '#f04a2a', 24); H(t, 'jose-corda-queda', .72, .52, 1.0, .55); t.texto('ジョゼ', .28, .34, .50, .32, '#ffffff', 'dela', '#5a0a06', .09); t.texto('ちいさなヒーロー', .28, .66, .50, .14, '#ffe14d', 'pop', '#5a0a06', .10); L.append(t.fim())
    t = N('#fbe4ee'); t.raios(.28, .55, '#f7c4da', 24); H(t, 'bruna-corda-queda', .28, .52, 1.0, .52); t.texto('ブルーナ', .71, .34, .52, .26, '#c2307a', 'dela', '#ffffff', .08); t.texto('最強のママ', .71, .64, .46, .16, '#17171a', 'pop'); L.append(t.fim())
    t = N('#17171a'); t.raios(.72, .55, '#2c2c36', 24); H(t, 'leandro-corda-queda', .74, .52, 1.0, .52); t.texto('レアンドロ', .30, .34, .54, .24, '#ffffff', 'dela', '#c8201a', .08); t.texto('夜のヒーロー', .30, .64, .48, .15, '#ff5a3a', 'reggae'); L.append(t.fim())
    t = N('#ff9a1f'); t.raios(.5, .5, '#ffc02f', 26); H(t, 'leandro-voador-voo', .66, .5, 1.0, .72); t.texto('太陽キャプテン', .33, .20, .60, .20, '#ffffff', 'dela', '#a8380c', .09); t.texto('空へ!', .20, .78, .32, .28, '#ffffff', 'reggae', '#a8380c', .09); L.append(t.fim())
    t = N('#ffffff'); t.bola(.5, .46, .36, '#d8261c'); t.texto('渋谷', .5, .44, .60, .44, '#ffffff', 'dela'); t.texto('ようこそ!', .5, .90, .46, .15, '#17171a', 'dela'); L.append(t.fim())
    t = N('#1d1f4a'); [t.r(0, k / 10, 1, k / 10 + .012, '#2a2d66') for k in range(10)]; t.r(.36, .16, .64, .60, '#9aa4b0', .08); t.r(.40, .24, .60, .39, '#17171a', .05); [t.bola(x, .315, .055, '#ff3a2a') for x in (.44, .56)]; t.r(.42, .47, .58, .53, '#17171a'); [t.r(.43 + k * .04, .47, .435 + k * .04, .53, '#9aa4b0') for k in range(4)]; t.r(.485, .06, .515, .16, '#9aa4b0'); t.bola(.5, .06, .04, '#ff3a2a'); t.r(.28, .64, .72, 1.1, '#7a8490', .06); t.texto('ロボット', .16, .28, .29, .18, '#ffe14d', 'dela'); t.texto('注意!', .84, .28, .27, .22, '#ff5a3a', 'reggae'); L.append(t.fim())
    t = N('#cfe8b0'); t.r(0, .74, 1, 1, '#7fb84a'); t.bola(.5, .80, .40, '#5fb0d8', .10); capivara(t, .47, .50, .28); t.texto('カピバラ温泉', .5, .13, .66, .17, '#2f6a34', 'pop', '#ffffff', .08); L.append(t.fim())
    return L


if __name__ == '__main__':
    random.seed(7)
    W, Hh = 2048, 2560
    folha = Image.new('RGB', (W, Hh), (30, 30, 36)); mapa = {}; y = 0
    def poe(nome, ims, x0=0, y0=None, larg=None):
        global y
        x = x0; yy = y if y0 is None else y0; w, h = ims[0].size; lim = larg or W; l = []
        for im in ims:
            if x + w > lim: x = x0; yy += h
            folha.paste(im, (x, yy)); l.append([x, yy, w, h]); x += w
        mapa[nome] = l
        if y0 is None: y = yy + h
        return yy + h
    poe('f61', f61() + titulos()); mapa['tit'] = mapa['f61'][24:]; mapa['f61'] = mapa['f61'][:24]
    poe('f41', simples(256, 64, W41)); poe('f25', simples(160, 64, W25)); poe('p5', simples(64, 320, P5, True)); poe('p3', simples(64, 192, P3, True))
    a = y; poe('ban', bandeiras(), 0, a, 512); poe('emp', cartazes(160, 352), 560, a); y = a + 416
    poe('pub', publicas(), 1536, a, 2048); poe('car', cartazes(320, 200)); poe('tel', telhados())
    print('altura usada', y, {k: len(v) for k, v in mapa.items()})
    H2 = (y + 63) // 64 * 64; folha = folha.crop((0, 0, W, H2)); folha.save('placas.png'); folha.save('placas.webp', quality=82, method=6)
    json.dump(dict(w=W, h=H2, m=mapa), open('placas.json', 'w')); print(folha.size, os.path.getsize('placas.webp'))
    T = teloes(); tl = Image.new('RGB', (2048, 640))
    for i, im in enumerate(T): tl.paste(im, (i % 4 * 512, i // 4 * 320))
    tl.save('telao.png'); tl.save('telao.webp', quality=84, method=6); print('telões', os.path.getsize('telao.webp'))
