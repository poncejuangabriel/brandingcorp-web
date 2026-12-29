# Motor de reels BRANDINGCORP (estilo gráfico 2D)
Vídeo vertical 1080x1920, 30 fps, dibujado por código (SVG por fotograma con `render(t)`). La voz sale de `../voz` (ver voz/LEEME.md).

Preparación, copiando estos archivos a una carpeta de trabajo: `npm i @fontsource/bebas-neue @fontsource/oswald` y `pip install --break-system-packages playwright soundfile`.

1. La voz genera `voz.wav` (44100 Hz) y `t.json` ([inicio, fin, texto] por frase).
2. `scene.js`: escenas y `render(t)`. Los componentes se reutilizan; escenas y tiempos se escriben nuevos en cada reel.
3. `gen.py` crea `p.html`; `cap.py s 0 2.5 7` saca fotogramas de prueba; `cap.py 0 303 a.mp4` renderiza un tramo.
4. `snd.py`: música y efectos (tiempos a mano) y mezcla en `mix.wav`.
5. Unir: `ffmpeg -f concat -i l.txt -i mix.wav -map 0:v -map 1:a -c:v copy -af loudnorm=I=-14:TP=-1.5 -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart salida.mp4`
