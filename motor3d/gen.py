import base64,subprocess
b=lambda p:base64.b64encode(open(p,'rb').read()).decode();F='node_modules/@fontsource/'
open('b.js','w').write('const DATA='+open('t.json').read()+';')
subprocess.check_call('npx esbuild scene.js --bundle --format=iife --log-level=error --outfile=o.js',shell=True)
css=f"@font-face{{font-family:Bebas;src:url(data:font/woff2;base64,{b(F+'bebas-neue/files/bebas-neue-latin-400-normal.woff2')})}}@font-face{{font-family:Osw;src:url(data:font/woff2;base64,{b(F+'oswald/files/oswald-latin-600-normal.woff2')})}}body{{margin:0;background:#000}}svg,canvas{{position:absolute;left:0;top:0;width:1080px;height:1920px}}"
open('p.html','w').write(f"<!DOCTYPE html><meta charset=utf8><style>{css}</style><div id=c></div><svg id=s viewBox='0 0 1080 1920'></svg><script src=b.js></script><script>Promise.all([document.fonts.load('40px Bebas'),document.fonts.load('40px Osw')]).then(()=>{{const x=document.createElement('script');x.src='o.js';x.onload=()=>window.ok=1;document.body.append(x)}})</script>")
