# Motor de reels BRANDINGCORP
Vídeo vertical 1080x1920, 30 fps, dibujado por código (SVG por fotograma con `render(t)`), voz Kokoro `em_alex`.

Preparación, en una carpeta de trabajo con estos archivos:
- `npm i @fontsource/bebas-neue @fontsource/oswald`
- `pip install --break-system-packages kokoro-onnx soundfile playwright`
- Bajar `kokoro-v1.0.onnx` y `voices-v1.0.bin` de https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/

Pasos:
1. `voz.py` genera `voz.wav` y `t.json`. Tal como está, lee los inicios de frase de un `t.json` existente ([inicio, fin, texto]); para un guion nuevo, escribir primero un `t.json` con los inicios y ajustar si una frase pisa la siguiente. El diccionario `say` cambia solo lo que se pronuncia (online = "onláin", stock = "estók"), no el subtítulo.
2. `scene.js`: escenas y función `render(t)`. Los componentes (camiseta, sudadera, taza, llavero, móvil, prensa, gimnasio, caja) se reutilizan; las escenas y los tiempos se escriben nuevos en cada reel.
3. `gen.py` crea `p.html`; `cap.py s 0 2.5 7` saca fotogramas de prueba; `cap.py 0 303 a.mp4` renderiza un tramo de fotogramas.
4. `snd.py` crea la música y los efectos (los tiempos de los efectos van a mano) y mezcla en `mix.wav`.
5. Unir: `ffmpeg -f concat -i l.txt -i mix.wav -map 0:v -map 1:a -c:v copy -af loudnorm=I=-14:TP=-1.5 -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart salida.mp4`
