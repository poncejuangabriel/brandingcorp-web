# Motor 3D: los personajes de BRANDINGCORP
three.js renderizado por fotograma. `npm i three esbuild @fontsource/bebas-neue @fontsource/oswald`.

Personajes fijos (no cambiar su aspecto entre episodios):
- `D`, el dueño del gimnasio: corpulento, barba marrón, gorro negro con cinta dorada, camiseta roja. Siempre complicado con sus cajas de camisetas.
- `C`, la socia: coleta oscura, sudadera amarilla, zapatillas rojas, móvil en la mano. Tranquila y con respuestas rápidas.
Decorados: gimnasio (caja, saco, mancuernas) y taller con plancha (en x=20).

- `t.json` lo escribe voz/dialogo.py: T (quién, inicio, fin, texto), END, env (volumen por fotograma, mueve la boca), px (cuándo pasa al taller) y p3 (segunda parte de la frase 4; se calcula aparte).
- En `scene.js`: `CAP` son los subtítulos a mano (`|` cambia de cartel, `/` de línea), `CUT` los planos, y las poses van por frase con `mix(t,[[tiempo,valor],...])`.
- `gen.py`, `cap.py` y `snd.py` funcionan igual que en motor/. Tarda unos 0,8 s por fotograma: renderizar en dos tramos, en segundo plano y con esperas de menos de 10 minutos.
- Revisar en los fotogramas que ningún objeto atraviese a otro.
