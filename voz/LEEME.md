# Voces (Supertonic 3, licencia MIT del código)
`pip install --break-system-packages sherpa-onnx librosa soundfile` y descomprimir en la carpeta de trabajo, desde https://github.com/k2-fsa/sherpa-onnx/releases/download/ :
- tts-models/sherpa-onnx-supertonic-3-tts-int8-2026-05-11.tar.bz2 (voz)
- asr-models/sherpa-onnx-whisper-turbo.tar.bz2 (transcriptor, para comprobar)

Voces fijas: narrador y dueño del gimnasio = sid 5; socia = sid 1. Velocidad 1.05-1.2, 20 pasos.
- `lib.py`: `tts()`, `say()`, `asr()`, `hear()`, `f0()`.
- `dialogo.py`: diálogo de dos personajes; graba unas 10 tomas por frase y elige la que el transcriptor entiende mejor y tiene más entonación. Escribe en ../reel3d (cambiar rutas si hace falta).
- `narracion.py`: una sola voz, ajustada a los inicios de un `t.json` existente.

Pronunciación: escribir "onláin" y "estoc" en el texto hablado, "Branding Corp" en dos palabras y "doble equis ele" para XXL. En pantalla se escribe normal.
Las preguntas de sí o no pueden salir sin entonación: mejor usar preguntas con qué, cómo, cuántas.
Al final, transcribir el audio ya mezclado y comprobar cada frase. Ignorar repeticiones al final de una transcripción corta.

- `lista.py guion.json carpeta`: narración nueva desde una lista [[frase, pausa después, velocidad]]; escribe voz.wav y t.json y muestra las pausas internas para sincronizar objetos con palabras. Tarda unos 10 min con 8 frases.
