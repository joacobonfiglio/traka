# Sistema visual de las propuestas (v2)

Hoja de estilos y movimiento compartidos por las propuestas de
`public/propuestas/<cliente>/index.html`.

- `core.css` — tokens, tipografía, botones, header fijo, hero a sangre,
  formulario del cotizador, grillas, FAQ, footer y barra fija de teléfono.
- `skins.css` — ocho pieles que se eligen con `data-rubro` en el `<body>`:
  `obra`, `taller`, `catalogo`, `consultorio`, `vigilancia`, `protocolo`,
  `estudio`, `calido`. Cada una cambia el hero, la retícula, las formas y
  el color; dos rubros distintos no deben verse iguales.
- `resp.css` — adaptaciones a 1040 / 860 / 640 px.
- `motion.js` — Lenis cableado con ScrollTrigger de GSAP, revelado del
  titular palabra por palabra, paralaje del hero y entradas por grilla.
- `gen.py` — aplica todo lo anterior a una propuesta existente: reemplaza
  el primer bloque `<style>` y la parte de movimiento del `<script>`, y
  agrega `data-rubro`. No toca el texto, los teléfonos, los mails, las
  imágenes, el JSON-LD ni el `noindex`.

Uso: `python3 -I tools/propuestas-v2/gen.py [slug ...]` (sin argumentos
procesa todos los slugs del mapa `RUBRO`). Es destructivo sobre el
archivo: conviene correrlo con el árbol limpio para poder revisar el diff.

Las propuestas no se indexan: `noindex` en el HTML, `X-Robots-Tag` en
`vercel.json` y exclusión del sitemap en `astro.config.mjs`.
