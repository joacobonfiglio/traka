# Traka

Este repositorio tiene dos cosas que se publican por separado en Vercel:

| Qué | Dónde vive | Qué publica |
|---|---|---|
| **La web pública** | la raíz del repositorio | `trakadigital.com` |
| **Traka Workspace** (gestión interna: clientes, proyectos, tareas, finanzas, documentos) | `workspace/` | el subdominio de la herramienta |

Los dos proyectos de Vercel apuntan al mismo repositorio y a la misma rama; lo único
que los diferencia es el **Root Directory**: vacío para la web, `workspace` para la
herramienta. Ver `DESPLIEGUE.md`.

El workspace tiene su propio README y su propio `DEPLOYMENT.md` dentro de `workspace/`.
Su base de datos (Supabase) no se toca desde acá.

---

# La web — trakadigital.com

Astro (salida estática) + Tailwind v4. **Sin librerías de animación en el navegador**: el
movimiento es CSS (`@keyframes`, `scroll-snap`, `:has()`, `::details-content`, transiciones de
vista nativas) más un único `src/scripts/motion.ts` con IntersectionObserver. Fuentes
autoalojadas con Fontsource.

```bash
npm install
npm run dev      # desarrollo
npm run build    # genera /dist
npm test         # sitemap, H1, canonical, largo de title/description y JSON-LD sobre /dist
npm run og       # regenera las imágenes de Open Graph en /public/og
npm run qa       # control de calidad en celular con Playwright (ver abajo)
```

## Páginas

| URL | Qué es |
|---|---|
| `/` | Home: hero, selector "¿Qué necesitás?", tres actos, servicios con precio, casos, proceso, FAQ y guías |
| `/servicios/desarrollo-web/` | Desarrollo de páginas web — desde $200.000 |
| `/servicios/google-y-redes/` | Perfil de Empresa en Google y redes — desde $100.000 |
| `/servicios/herramientas-a-medida/` | Herramientas y plataformas a medida — a presupuesto |
| `/guias/` + `/guias/<slug>/` | Centro de guías |
| `/sobre-nosotros/` | Origen, el nombre, cómo trabajamos |
| `/legales/privacidad/` · `/legales/cookies/` · `/legales/terminos/` | Legales, con `noindex, follow` y fuera del sitemap |
| `404` | Página propia con salida a WhatsApp |
| `/llms.txt` | Resumen en texto plano para asistentes de IA, generado desde los mismos datos |

`/servicios/` (la vieja página general) redirige con 301 al listado de la home: ver `vercel.json`.

## Una sola fuente de datos: `src/site.ts`

Contacto, ciudad, servicios con su precio y **todo el contenido de cada página de servicio**
(qué incluye, cuándo te sirve, preguntas frecuentes) salen de ahí. De ese archivo se alimentan
el texto visible, el JSON-LD, el sitemap, las imágenes de Open Graph y `/llms.txt`.

**Regla: lo que no está confirmado queda vacío y no se muestra.** Cada dato pendiente tiene su
`TODO(cliente)` en el código; ninguno aparece en pantalla.

### Agregar un servicio
Sumá una entrada a `servicios` en `src/site.ts` con su bloque `detalle` y su `page`. La página
se genera sola desde `src/pages/servicios/[slug].astro`, y entra en el menú, en el sitemap y en
`/llms.txt` sin tocar nada más. Después corré `npm run og`.

### Agregar una guía
Creá un `.md` en `src/content/guias/`. El frontmatter está tipado en `src/content.config.ts`
(el build falla si el `title` pasa de 60 caracteres o la `description` de 158). Con `servicio:`
la guía enlaza sola al servicio que corresponde. Después corré `npm run og`.

### Conectar WhatsApp
Poné el número en `site.whatsapp`, en formato internacional sin `+` (ej. `5492235551234`).
Hasta entonces los botones se ven pero no abren nada. Cada botón lleva su mensaje precargado y
un `data-wa` con el origen (header, hero, selector-google, servicio-web, guia-…, flotante…).

### Medición
`PUBLIC_GA_ID` en `.env.production` (y en Vercel). Analytics y el aviso de cookies solo se
cargan en producción y solo si ese ID existe. Hasta que la persona acepta, el consentimiento
está en `denied`; la elección se guarda en `localStorage` y se puede cambiar desde
`/legales/cookies/`. Eventos: `click_whatsapp` con `ubicacion` y `servicio`, y `click_como_llegar`.

## Imágenes de Open Graph

`npm run og` genera una imagen por página con satori + resvg, usando la tipografía y los colores
de la marca, y las deja en `public/og/`. Los PNG se versionan en el repositorio **a propósito**:
así el deploy no depende de binarios nativos. Hay que volver a correrlo cuando cambia un título
de servicio o de guía.

## Control de calidad en celular

`npm run qa` necesita Playwright y el sitio ya construido y servido:

```bash
npm run build
npx astro preview --port 4321 &
npm i --no-save playwright
npm run qa
```

Revisa, en iPhone SE / iPhone 13 / Pixel 7 y sobre las 12 páginas: desborde horizontal (con
scroll hasta el final y con el menú abierto), el selector y su panel, los acordeones, el
carrusel, que todos los links de WhatsApp estén medidos, que el zoom siga habilitado y que no
haya marcadores pendientes a la vista.

## Editar el diseño
Tokens de color, tipografía y componentes visuales: `src/styles/global.css`.

## Propuestas para clientes

Para compartir una propuesta de web con alguien, dejá la carpeta del cliente en
`public/propuestas/` y queda publicada en `trakadigital.com/propuestas/<cliente>/`:

```
public/propuestas/
  lavanderia-del-sur/
    index.html        → trakadigital.com/propuestas/lavanderia-del-sur/
    imagen.jpg
```

Es HTML suelto: no hay que tocar Astro ni pasar por el build del sitio. Se publica con
el siguiente despliegue.

Las propuestas **no se indexan**: están bloqueadas en `public/robots.txt` y el
`vercel.json` les manda una cabecera `X-Robots-Tag: noindex, nofollow`. No aparecen en
Google ni en el sitemap, pero cualquiera con el link las ve, así que no pongas ahí nada
que no puedas compartir.

## Proyectos

Un proyecto es un `.json` en `src/content/proyectos/`. De ahí salen las tarjetas de la
home (`#casos`), el listado de `/proyectos/` y, cuando corresponde, su página de caso.

Hay dos formas:

| | Página de caso | Página suelta |
|---|---|---|
| `caso` | `true` (por defecto) | `false` |
| Dónde vive la página | la genera Astro en `/proyectos/<slug>/` | HTML suelto en `public/proyectos/<slug>/` |
| A dónde lleva la tarjeta | a la página de caso | a `sitio` |
| Campos obligatorios | `title`, `metaDescription`, `h1`, `negocio`, `queHicimos` | `sitio` |
| Indexación | sí: entra al sitemap y a `/llms.txt` | no: `noindex` en el HTML y `X-Robots-Tag` en `vercel.json` |

Un proyecto puede tener las dos cosas: Lavi tiene su caso en `/proyectos/lavi/` y su
landing suelta en `/proyectos/lavi/sitio/`, enlazada desde el caso con el campo `sitio`.

**Importante:** si un proyecto tiene `caso: true`, su carpeta en `public/proyectos/<slug>/`
no puede tener un `index.html`. Astro saltea la página generada cuando existe uno con el
mismo nombre en `public/` —avisa con un `[WARN]` en el build— pero la URL igual queda en
el sitemap, así que terminaría apuntando a una página con `noindex`. Por eso la landing de
Lavi vive en `sitio/` y no en la raíz de su carpeta.

Las páginas sueltas tampoco salen en los carruseles de las páginas de ciudad ni de rubro:
ahí se muestran trabajos entregados, no demos ni lanzamientos.

```
public/proyectos/
  brava/
    index.html        → trakadigital.com/proyectos/brava/
    img/              → fotos de la demo
    tarjeta.webp      → imagen de la tarjeta (y tarjeta-640.webp para el srcset)
  lavi/
    escritorio.webp   → captura del caso
    sitio/index.html  → trakadigital.com/proyectos/lavi/sitio/
```

Los tests (`npm test`) reconocen una página suelta porque su `index.html` existe tal cual
en `public/`: a esas no les exigen el contrato de página (un solo H1, canonical, JSON-LD),
pero sí que lleven `noindex` y queden fuera del sitemap.
