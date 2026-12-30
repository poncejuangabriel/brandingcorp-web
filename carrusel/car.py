import base64,sys
from playwright.sync_api import sync_playwright
b=lambda p:base64.b64encode(open(p,'rb').read()).decode();F='../reel/node_modules/@fontsource/'
css=f"""@font-face{{font-family:Bebas;src:url(data:font/woff2;base64,{b(F+'bebas-neue/files/bebas-neue-latin-400-normal.woff2')})}}
@font-face{{font-family:Osw;src:url(data:font/woff2;base64,{b(F+'oswald/files/oswald-latin-600-normal.woff2')})}}
*{{box-sizing:border-box;margin:0}}body{{width:1080px;height:1350px;background:#0E0E10;color:#F3EEE4;position:relative;overflow:hidden}}
.ph{{position:absolute;inset:0;background-repeat:no-repeat}}
.t{{position:absolute;left:0;right:0;bottom:0;background:#0E0E10;border-top:14px solid #D7263D;padding:44px 64px 60px}}
h1{{font:400 112px/1.0 Bebas}}p{{font:600 46px/1.35 Osw;margin-top:16px}}b{{color:#E9B949;font-weight:inherit}}
.c{{position:absolute;inset:0;padding:0 80px;display:flex;flex-direction:column;justify-content:center}}.c h1{{font-size:170px}}
.w{{position:absolute;left:80px;bottom:90px;font:400 90px/1 Bebas}}.w small{{display:block;font:600 42px/1.5 Osw;color:#E9B949}}
li{{font:600 54px/1.3 Osw;list-style:none;padding:26px 0;border-bottom:3px solid #3a3a40}}ul{{padding:0;margin-top:40px}}"""
def ph(i,size,pos,h,p=''): return f"<div class=ph style=\"background-image:url(data:image/jpeg;base64,{b(i)});background-size:{size};background-position:{pos}\"></div><div class=t><h1>{h}</h1>{'<p>'+p+'</p>' if p else ''}</div>"
end=lambda h:f"<div class=c><h1>{h}</h1><p>Escríbenos y te contamos cómo quedaría con tu logo.</p></div><div class=w>BRANDINGCORP<small>@brandingcorp.es</small></div>"
S={'llavero_1':ph('n1.jpg','1080px','0 -370px','Este llavero <b>abre enlaces</b>','Acerca el móvil y listo.'),
'llavero_2':ph('n2.jpg','1250px','-90px -520px','Dentro lleva <b>un chip NFC</b>','Se programa con el enlace que tú elijas.'),
'llavero_3':"<div class=c style='justify-content:flex-start;padding-top:130px'><h1 style='font-size:150px'>¿Qué puede <b>abrir</b>?</h1><ul><li>La web de tu gimnasio</li><li>Tu WhatsApp</li><li>Tu Instagram</li><li>La tienda online de tu gimnasio</li></ul></div>",
'llavero_4':ph('n3.jpg','1080px','0 -430px','Con <b>tu logo</b> delante','Impreso en 3D en nuestro taller.'),
'llavero_5':end('¿Lo quieres para <b>tu gimnasio</b>?'),
'sudadera_1':ph('s2.jpg','1080px','0 -110px','Sudadera <b>con mensaje</b>','No solo el logo en el pecho.'),
'sudadera_2':ph('s2.jpg','1800px','-345px -860px','El detalle <b>de cerca</b>','Estampada en DTF en nuestro taller.'),
'sudadera_3':ph('s1.jpg','1330px','42% 24%','Delante, <b>el logo</b>','Discreto, para llevarla también fuera del tatami.'),
'sudadera_4':end('¿Qué diría la de <b>tu academia</b>?')}
with sync_playwright() as P:
    br=P.chromium.launch();pg=br.new_page(viewport=dict(width=1080,height=1350))
    for k,h in S.items(): pg.set_content(f"<meta charset=utf8><style>{css}</style>{h}");pg.evaluate("document.fonts.ready");pg.wait_for_timeout(250);pg.screenshot(path=k+'.jpg',type='jpeg',quality=92)
