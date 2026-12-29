import json,base64
b=lambda p:base64.b64encode(open(p,'rb').read()).decode()
F='node_modules/@fontsource/'
css=f"""@font-face{{font-family:Bebas;src:url(data:font/woff2;base64,{b(F+'bebas-neue/files/bebas-neue-latin-400-normal.woff2')})}}
@font-face{{font-family:Osw;src:url(data:font/woff2;base64,{b(F+'oswald/files/oswald-latin-600-normal.woff2')})}}
body{{margin:0;background:#0E0E10}}svg{{display:block}}"""
open('p.html','w').write(f"<meta charset=utf8><style>{css}</style><svg id=s width=1080 height=1920 viewBox='0 0 1080 1920'></svg><script>const T={open('t.json').read()};{open('scene.js').read()}</script>")
