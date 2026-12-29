import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

/** Guías en Markdown. Para sumar una, agregá un .md en src/content/guias/. */
const guias = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/guias' }),
  schema: z.object({
    title: z.string().max(60, 'El title no puede pasar de 60 caracteres'),
    description: z.string().max(158, 'La description no puede pasar de 158 caracteres'),
    h1: z.string(),
    kicker: z.string(),
    resumen: z.string(),
    fecha: z.coerce.date(),
    actualizada: z.coerce.date().optional(),
    lectura: z.number(),
    /** Tres o cuatro ideas en una línea: salen arriba, en el bloque "En resumen". */
    clave: z.array(z.string()).min(2).max(5),
    /** Preguntas al final de la guía. Van también como FAQPage en el JSON-LD. */
    faqs: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
    /** Temas de la guía, para articleSection y keywords. */
    temas: z.array(z.string()).default([]),
    servicio: z.enum(['web', 'seo', 'medida', 'redes']).optional(),
    destacada: z.boolean().default(false),
  }),
});

/**
 * Ciudades. Un archivo por ciudad, con el bloque local de cada servicio dentro.
 * Agregar una ciudad = agregar un .json acá: salen sus tres páginas, sus enlaces
 * entre ciudades y sus entradas del sitemap, sin tocar ningún componente.
 */
const ciudades = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/ciudades' }),
  schema: z.object({
    ciudadNombre: z.string(),
    /** areaServed del JSON-LD ProfessionalService. */
    areaServed: z.string(),
    /** Orden en /donde-trabajamos/ y en los enlaces entre ciudades. */
    orden: z.number(),
    /** Bloque 7, "Cómo te atendemos". Propio de la ciudad. */
    atencion: z.string(),
    /**
     * Enlaces a las páginas por rubro que le sirven a esta ciudad. Van debajo
     * del contexto local, porque dependen de qué negocios hay acá. La página
     * del servicio que se está viendo se saca sola, para no enlazarse a sí misma.
     */
    enlacesRubro: z
      .array(z.object({ href: z.string(), label: z.string(), texto: z.string().default('') }))
      .default([]),
    /** Bloque local de cada servicio, por slug de servicio. */
    servicios: z.record(
      z.enum(['desarrollo-web', 'posicionamiento-seo', 'plataformas-a-medida']),
      z.object({
        title: z.string().max(60, 'El title no puede pasar de 60 caracteres'),
        metaDescription: z.string().max(158, 'La description no puede pasar de 158 caracteres'),
        h1: z.string(),
        bajada: z.string(),
        /**
         * Respuesta directa, debajo de la portada: de 40 a 60 palabras con el
         * servicio, la ciudad, el precio y la forma de trabajo. Distinta en
         * cada página: es lo primero que lee alguien que llega de una búsqueda.
         */
        respuestaDirecta: z.string().default(''),
        /** Bloque 3: dos o tres párrafos propios de la ciudad. */
        contextoLocal: z.array(z.string()).min(2).max(3),
        /** Qué hacemos y cuándo, por etapas. Vacío = no se muestra. */
        etapas: z
          .object({
            titulo: z.string(),
            filas: z.array(z.object({ cuando: z.string(), que: z.string() })).min(2),
            /** Línea debajo de la tabla, para lo que la tabla no puede prometer. */
            nota: z.string().default(''),
          })
          .optional(),
        /** Qué hace cambiar el precio en esta ciudad. Vacío = no se muestra. */
        precioLocal: z
          .object({
            titulo: z.string(),
            intro: z.string(),
            factores: z.array(z.object({ t: z.string(), d: z.string() })).min(2),
            cierre: z.string().default(''),
            enlace: z.object({ href: z.string(), label: z.string() }).optional(),
          })
          .optional(),
        /** Bloque 4: dos de las cuatro situaciones son propias de la ciudad. */
        problemasLocales: z.array(z.object({ t: z.string(), d: z.string() })).length(2),
        /** Bloque 9: las preguntas propias de la ciudad. Tres como mínimo. */
        faqsCiudad: z
          .array(
            z.object({
              q: z.string(),
              a: z.string(),
              /** Enlaces que van debajo de la respuesta, cuando la respuesta nombra páginas. */
              enlaces: z.array(z.object({ href: z.string(), label: z.string() })).default([]),
            }),
          )
          .min(3),
        /**
         * Bloques de texto propios de la ciudad, además de los fijos: prueba local
         * con clientes de ahí, lo que se ve en sus búsquedas, lo que haga falta.
         * Se muestran después del caso destacado, en el orden en que estén acá.
         */
        bloquesLocales: z
          .array(
            z.object({
              kicker: z.string(),
              titulo: z.string(),
              parrafos: z.array(z.string()).default([]),
              /** Encabezado de la lista, cuando hace falta presentarla ("Casos:"). */
              itemsTitulo: z.string().default(''),
              /** Lista con enlaces internos: negocios de la ciudad, casos, proyectos. */
              items: z
                .array(
                  z.object({
                    nombre: z.string(),
                    href: z.string(),
                    texto: z.string().default(''),
                    /** Fuente y fecha, obligatoria cuando el texto trae un número. */
                    fuente: z.string().default(''),
                    /** Texto del enlace al caso. Vacío = el enlace va en el nombre. */
                    enlace: z.string().default(''),
                  }),
                )
                .default([]),
              /** Fuente y fecha de los números del bloque. */
              fuentes: z.array(z.string()).default([]),
              /** Enlace al pie del bloque. */
              enlace: z.object({ href: z.string(), label: z.string() }).optional(),
              /** Párrafo de cierre del bloque. */
              cierre: z.string().default(''),
              /**
               * Dónde va el bloque. `antes-del-contexto` lo sube justo debajo de
               * la portada, para la prueba local que conviene ver primero.
               */
              posicion: z.enum(['antes-del-contexto', 'despues-del-caso']).default('despues-del-caso'),
            }),
          )
          .default([]),
        whatsappMensaje: z.string(),
      }),
    ),
  }),
});

/** Una imagen del sitio: siempre con alt y con medidas, para no mover el layout. */
const imagen = z.object({ src: z.string(), alt: z.string(), width: z.number(), height: z.number() });

/**
 * Proyectos. Un archivo por trabajo. Los casos largos pueden llevar números,
 * y cada uno va con su fuente y su fecha: el schema no deja publicar uno sin ella.
 */
const proyectos = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/proyectos' }),
  schema: z
    .object({
      nombre: z.string(),
      /** Qué se entregó o de qué rubro es: "Plataforma a medida", "Gastronomía". Sale en la tarjeta. */
      kind: z.string(),
      /** Id del servicio en site.ts: web, seo, medida, redes. */
      servicio: z.enum(['web', 'seo', 'medida', 'redes']),
      /** Color de la banda de la maqueta. */
      tone: z.enum(['fuego', 'chispa', 'arena', 'mar']),
      orden: z.number(),
      /** Una línea sobre el trabajo. Sale en la tarjeta, debajo del rubro. */
      descripcion: z.string().default(''),
      /**
       * `true` = es una demo por rubro, no un trabajo para un cliente. Se muestra
       * aparte: debajo de "Negocios reales" van sólo clientes y productos reales.
       */
      demo: z.boolean().default(false),
      /**
       * Página estática del proyecto que vive en `public/` (HTML suelto, noindex).
       * Vacío = el proyecto no tiene una.
       */
      sitio: z.string().default(''),
      /**
       * `false` = no se genera la página de caso en /proyectos/<slug>/ y la tarjeta
       * lleva directo a `sitio`. Para proyectos que sólo tienen su página estática.
       */
      caso: z.boolean().default(true),
      /** Los cinco campos que siguen son obligatorios cuando hay página de caso. */
      title: z.string().max(60, 'El title no puede pasar de 60 caracteres').optional(),
      metaDescription: z.string().max(158, 'La description no puede pasar de 158 caracteres').optional(),
      h1: z.string().optional(),
      /** Qué es el negocio y con qué venía. */
      negocio: z.string().optional(),
      /** Qué construimos. Una línea por pieza. */
      queHicimos: z.array(z.string()).min(2).optional(),
      /** URL pública del sitio del cliente. Vacío = no se muestra el enlace. */
      url: z.string().default(''),
      captura: z.object({ src: z.string(), alt: z.string(), width: z.number(), height: z.number(), caption: z.string() }).optional(),
      /** Cita del cliente. Vacía = no se muestra el bloque. */
      cita: z.object({ texto: z.string(), autor: z.string() }).optional(),

      /* ---- Caso largo. Un proyecto sin estos campos muestra la página corta. ---- */

      /** Resumen destacado: rubro, dirección y qué se hizo, uno por dato. */
      resumen: z.array(z.string()).default([]),
      /**
       * Los números del caso, en grande. `fuente` es obligatoria: un dato sin
       * fuente y sin fecha no se publica.
       */
      destacados: z.array(z.object({ valor: z.string(), fuente: z.string() })).default([]),
      /** Portada del caso. Cuando está, reemplaza a la tarjeta en la cabecera. */
      portada: imagen.optional(),
      /** Las secciones del caso, en orden. Cada una es un H2 de la página. */
      secciones: z
        .array(
          z.object({
            titulo: z.string(),
            parrafos: z.array(z.string()).default([]),
            /** Sub-bloques con H3. */
            items: z.array(z.object({ t: z.string(), d: z.string() })).default([]),
            /** Fuente y fecha de los números del bloque. */
            fuentes: z.array(z.string()).default([]),
            imagenes: z.array(imagen).default([]),
          }),
        )
        .default([]),
      /** CTA propio del caso, con su mensaje de WhatsApp. */
      ctaCaso: z.object({ label: z.string(), mensaje: z.string() }).optional(),
      /** Servicios relacionados, al pie del caso. */
      relacionados: z.array(z.object({ href: z.string(), label: z.string() })).default([]),
      /**
       * Proyectos que no se listan en "Otros proyectos" de este caso. Sirve
       * cuando nombrar otro trabajo en esta página confundiría al lector.
       */
      ocultarEnOtros: z.array(z.string()).default([]),
    })
    .refine((p) => !p.caso || (p.title && p.metaDescription && p.h1 && (p.secciones.length > 0 || (p.negocio && p.queHicimos))), {
      message: 'Un proyecto con página de caso necesita title, metaDescription, h1 y, o bien secciones, o bien negocio y queHicimos',
    })
    .refine((p) => p.destacados.every((d) => d.fuente.trim().length > 0), {
      message: 'Cada dato destacado tiene que llevar su fuente',
    })
    .refine((p) => p.caso || p.sitio, {
      message: 'Un proyecto sin página de caso necesita `sitio`: es el único lugar al que puede llevar la tarjeta',
    }),
});

/** Rubros. Un archivo por rubro: agregar uno es agregar un .json. */
const rubros = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/rubros' }),
  schema: z.object({
    nombre: z.string(),
    orden: z.number(),
    title: z.string().max(60, 'El title no puede pasar de 60 caracteres'),
    metaDescription: z.string().max(158, 'La description no puede pasar de 158 caracteres'),
    h1: z.string(),
    bajada: z.string(),
    /** Dos párrafos sobre cómo busca y decide el cliente de ese rubro. */
    contexto: z.array(z.string()).length(2),
    /** Qué tiene que tener la web de ese rubro. */
    queNecesita: z.array(z.object({ t: z.string(), d: z.string(), icon: z.string() })).min(4),
    faqs: z.array(z.object({ q: z.string(), a: z.string() })).min(3),
    whatsappMensaje: z.string(),
  }),
});

export const collections = { guias, ciudades, proyectos, rubros };
