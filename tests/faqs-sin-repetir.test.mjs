/**
 * Ninguna página puede repetir una pregunta, ni en la FAQ visible ni en el
 * FAQPage del schema, y las dos listas tienen que decir lo mismo.
 * Corre sobre /dist, después de `npm run build`.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const DIST = new URL('../dist/', import.meta.url).pathname;

const paginas = [];
(function walk(dir) {
  for (const e of readdirSync(dir)) {
    const full = join(dir, e);
    if (statSync(full).isDirectory()) walk(full);
    else if (e === 'index.html') paginas.push(full);
  }
})(DIST);

const desescapar = (s) => s
  .replaceAll('&quot;', '"').replaceAll('&#39;', "'").replaceAll('&amp;', '&')
  .replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&nbsp;', ' ');

/** Preguntas visibles: el <span> de cada <summary> de la FAQ. */
function preguntasVisibles(html) {
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? '';
  return [...main.matchAll(/<summary[^>]*>\s*<span>([\s\S]*?)<\/span>/g)]
    .map((m) => desescapar(m[1].replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim());
}

/** Preguntas del FAQPage del JSON-LD. */
function preguntasDelSchema(html) {
  const out = [];
  for (const m of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    let dato;
    try { dato = JSON.parse(m[1]); } catch { continue; }
    if (dato['@type'] === 'FAQPage') out.push(...dato.mainEntity.map((q) => q.name));
  }
  return out;
}

/** Sin tildes, signos ni mayúsculas, para comparar preguntas. */
const limpiar = (q) => q.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();

const repetida = (lista) => {
  const vistas = [];
  for (const q of lista.map(limpiar)) {
    for (const v of vistas) {
      const [corta, larga] = q.length <= v.length ? [q, v] : [v, q];
      if (larga === corta || larga.startsWith(`${corta} `)) return [v, q];
    }
    vistas.push(q);
  }
  return null;
};

test('hay páginas construidas', () => {
  assert.ok(paginas.length > 0, 'no hay nada en /dist: corré `npm run build` antes');
});

for (const f of paginas) {
  const ruta = `/${relative(DIST, f).replace(/index\.html$/, '')}`;
  if (ruta.startsWith('/propuestas/') || ruta.startsWith('/proyectos/lavi/sitio/')) continue;
  const html = readFileSync(f, 'utf8');
  const visibles = preguntasVisibles(html);
  const schema = preguntasDelSchema(html);
  if (visibles.length === 0 && schema.length === 0) continue;

  test(`${ruta} no repite preguntas`, () => {
    const dup = repetida(visibles);
    assert.equal(dup, null, dup ? `repite "${dup[0]}" y "${dup[1]}"` : '');
    const dupSchema = repetida(schema);
    assert.equal(dupSchema, null, dupSchema ? `el schema repite "${dupSchema[0]}" y "${dupSchema[1]}"` : '');
  });

  if (schema.length > 0 && visibles.length > 0) {
    test(`${ruta} muestra las mismas preguntas que el schema`, () => {
      assert.deepEqual(schema.map(limpiar).sort(), visibles.map(limpiar).sort());
    });
  }
}
