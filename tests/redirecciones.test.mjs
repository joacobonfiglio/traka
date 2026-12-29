/**
 * Las redirecciones de vercel.json tienen que llegar en un solo salto a una
 * página que existe. Falla si un destino no está en /dist, si es a su vez el
 * origen de otra redirección (dos saltos) o si una URL vieja quedó sin su
 * variante con y sin barra final. Corre sobre /dist, después de `npm run build`.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';

const DIST = new URL('../dist/', import.meta.url).pathname;
const { redirects } = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));

/** Dónde vive en /dist la ruta que pide un destino. Null = no existe. */
function archivoDe(ruta) {
  const limpia = ruta.replace(/^\//, '').replace(/#.*$/, '');
  if (!limpia) return join(DIST, 'index.html');
  const directo = join(DIST, limpia);
  if (existsSync(directo) && statSync(directo).isFile()) return directo;
  const conIndex = join(DIST, limpia, 'index.html');
  return existsSync(conIndex) ? conIndex : null;
}

const fuentes = new Set(redirects.map((r) => r.source));

test('hay redirecciones cargadas', () => {
  assert.ok(redirects.length > 0, 'vercel.json no tiene redirects');
});

for (const { source, destination, permanent } of redirects) {
  test(`${source} redirige a una página que responde 200`, () => {
    assert.ok(archivoDe(destination), `${source} apunta a ${destination}, que no está en /dist`);
  });

  test(`${source} llega en un solo salto`, () => {
    const destinoSinAncla = destination.replace(/#.*$/, '');
    for (const forma of [destinoSinAncla, destinoSinAncla.replace(/\/$/, '')]) {
      assert.ok(!fuentes.has(forma) || forma === source,
        `${source} lleva a ${destination}, que vuelve a redirigir`);
    }
  });

  test(`${source} es permanente`, () => {
    assert.equal(permanent, true, `${source} tiene que ser 301`);
  });
}

/** Patrones con comodín, ya como expresión regular: cubren varias rutas de una. */
const comodines = [...fuentes]
  .filter((s) => s.includes('('))
  .map((s) => new RegExp(`^${s.replace(/\(\.\*\)/g, '.*')}$`));

const cubierta = (ruta) => fuentes.has(ruta) || comodines.some((re) => re.test(ruta));

test('cada URL vieja está con y sin barra final', () => {
  for (const source of fuentes) {
    if (source.includes('(')) continue; // el comodín ya cubre las dos formas
    const par = source.endsWith('/') ? source.slice(0, -1) : `${source}/`;
    assert.ok(cubierta(par), `falta la variante ${par} de ${source}`);
  }
});
