# Stand · todo en esta carpeta
- `acrilico-carta.docx` / `.pdf`: acrílico sku 30096 (28 × 9.5 × 8.5 cm). Una hoja carta horizontal con las dos caras: la de arriba (Instagram) va girada 180° y la de abajo (web) normal. Imprimir en bond carta, **doblar por la mitad** (línea punteada del centro) y meter en el acrílico: cada lado queda derecho. El Word tiene las caras como imágenes de 27.9 × 9.5 cm, sin márgenes.
- `acrilico-carta-sin-aliados.docx` / `.pdf`: lo mismo sin logos de terceros (usar si las instituciones no han autorizado).
- `acrilico-carta-solo-logo.docx` / `.pdf`: mismo formato (hoja carta que se dobla, cara de arriba girada 180°) pero solo con el logo de Next Legal, sin QR ni otras marcas.
- `flyer-carta.pdf` / `.png`: flyer con los tres QR.
- `qr-web`, `qr-instagram`, `qr-encuesta` (`.svg` y `.png`).
- `video-*.mp4`: para el monitor. `video-monitor-completo` (EL VIDEO PARA EL LOOP, 3 min 54 s: logo con lema → 6 videos del stand → QR lento → cierre con los 3 QR → 3 logos en bucle (claro, presentación clara y tinta); empalma solo), `video-qr-lento` (un QR grande por vez, 18 s cada uno, para escanear con calma), `video-cta-qr` (cierre con los 3 QR), `video-stand-01…06` y `video-logo-bucle-*`.
- `videos-anteriores.zip`: respaldo de los videos de antes del cambio de dirección.

Enlaces: web https://nextlegalhn.github.io/ · Instagram https://www.instagram.com/nextlegalhn/ · encuesta https://forms.gle/wK3WDjRJYFCfWh4z8

Regenerar todo si cambia un enlace (código en `web/scripts/stand/`): editarlo en `impresos.mjs` y `escena.js`, y correr `web/scripts/stand/todo.sh` (~15 min). El video lento: `node scripts/stand/cta-lento.mjs` (desde `web/`).
