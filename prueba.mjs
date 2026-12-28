// node prueba.mjs (sin red: fetch simulado)
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import {
  CATEGORIAS, CONOCIDAS, IDEAS, TEMAS, aTexto, cabe, cifraPortada, coloresDe, conComentario, conDueno, corregir, crearBusqueda,
  credito, deCleveland, deCommons, delCatalogo, deNasa, deOpenverse, encaja, interpretar, nombreArchivo, normalizar,
  puntos, selloDe, soloHttps, sugerir, terminoProhibido, totales, traducir,
} from './fuentes.js';
import { ANIME, AUTORES } from './anime.js';
import { extraerObjeto, preguntar, validar } from './ia.js';

// Palabras
assert.equal(normalizar('  Montañas, ¡de NOCHE! '), 'montanas de noche');
assert.deepEqual(traducir('Coches japoneses de noche con neones'), ['car', 'japanese', 'night', 'neon']);
assert.deepEqual(traducir('flores de cerezo y fuegos artificiales'), ['cherry', 'blossoms', 'fireworks']);
assert.deepEqual(traducir('luces de la ciudad, constructor'), ['light', 'city', 'constructor']);

// Filtro
assert.equal(terminoProhibido('class car'), false);
assert.equal(terminoProhibido('grass Essex años 90'), false);
for (const malo of ['cleavage', 'large_breasts 1girl', 'chica desnuda', 'ropa interior', 'Bañador', 'blood']) {
  assert.equal(terminoProhibido(malo), true, malo);
}

// Relevancia
assert.ok(!encaja('Beach, Ré island | CC-Zero|Beaches of Île de Ré', ['re', 'zero']));
assert.ok(!encaja('Rainer Müller', ['rain']));
assert.ok(encaja('Felis catus on snow | Female cats', ['cat', 'snow']));

// Conversión a Fondo
assert.equal(soloHttps('http://a.test/x'), '');
assert.equal(soloHttps('javascript:alert(1)'), '');
assert.equal(aTexto('<a href="x">Ana &amp; Luis</a> &#233;&#x41;'), 'Ana & Luis éA');

const pagina = (pageid, extra = {}, meta = {}) => ({
  pageid, index: pageid, title: `File:Class car zzcar ${pageid}.jpg`,
  imageinfo: [{
    url: `https://upload.wikimedia.org/a/${pageid}.jpg`, thumburl: `https://upload.wikimedia.org/a/960px-${pageid}.jpg`,
    descriptionurl: 'https://commons.wikimedia.org/wiki/x', width: 4000, height: 2500,
    extmetadata: { Artist: { value: '<b>Eva</b>' }, LicenseShortName: { value: 'CC BY-SA 4.0' }, LicenseUrl: { value: 'http://x.test' }, ...meta }, ...extra,
  }],
});
const commons = deCommons(pagina(1), 'ordenador');
assert.deepEqual([commons.autor, commons.licenciaUrl], ['Eva', '']);
assert.match(commons.media, /\/1920px-/);
assert.equal(deCommons(pagina(1), 'movil'), null);
assert.equal(deCommons(pagina(1, {}, { Categories: { value: 'Nude art' } }), 'ordenador'), null);
assert.equal(deCommons(pagina(1, { url: 'https://upload.wikimedia.org/a.tif' }), 'ordenador'), null);

// Licencias, autor, fan art y cosplay
for (const licencia of ['CC0', 'Public domain', 'CC BY 2.0', 'CC BY-SA 3.0 de', 'GFDL', 'No restrictions']) {
  assert.ok(deCommons(pagina(1, {}, { LicenseShortName: { value: licencia } }), 'ordenador'), licencia);
}
for (const meta of [
  ...['', 'CC BY-NC 2.0', 'CC BY-NC-SA 4.0', 'CC BY-ND 4.0', 'Fair use', 'Copyrighted'].map((value) => ({ LicenseShortName: { value } })),
  { Artist: { value: '' } }, { Artist: { value: 'Unknown author' } },
  ...['Fan art', 'Fanart of dragons', 'Cosplayers in Japan', 'Anime conventions', 'Mascots', 'Action figures', 'Video games',
    'Fictional characters', 'Gundam statue', 'Pokémon', 'Star Wars', 'Toys'].map((value) => ({ Categories: { value } })),
]) assert.equal(deCommons(pagina(1, {}, meta), 'ordenador'), null, JSON.stringify(meta));
assert.ok(deCommons(pagina(1, {}, { Categories: { value: 'Chinese characters|Toyota vehicles' } }), 'ordenador'));

const abierta = {
  id: 'z', title: 'Faro', url: 'https://upload.wikimedia.org/a/Faro%C3%A9.jpg?x=1', width: 3000, height: 2000,
  license: 'by-sa', license_version: '4.0',
};
assert.match(deOpenverse(abierta, 'ordenador').mini, /FilePath\/Faro%C3%A9\.jpg&width=960$/);
assert.equal(deOpenverse(abierta, 'ordenador').licencia, 'CC BY-SA 4.0');
assert.equal(deOpenverse({ ...abierta, mature: true }, 'ordenador'), null);
assert.equal(deOpenverse(abierta, 'movil'), null);
for (const extra of [{ license: 'by-nc' }, { license: 'by-nd' }, { license: '' }, { title: 'Naruto' }, { tags: [{ name: 'cosplay' }] }]) {
  assert.equal(deOpenverse({ ...abierta, ...extra }, 'ordenador'), null, JSON.stringify(extra));
}

// Búsqueda
const json = (datos, status = 200) => new Response(JSON.stringify(datos), { status });
let pedidas = [];
let falla = () => false;
globalThis.fetch = async (direccion) => {
  pedidas.push(String(direccion));
  const u = new URL(direccion);
  if (falla(u.hostname)) return json({}, 500);
  if (u.hostname === 'commons.wikimedia.org') return json({ query: { pages: [pagina(2), pagina(1)] } });
  return json({ page_count: 1, results: [{ ...abierta, url: 'https://upload.wikimedia.org/a/1.jpg' }] });
};
const todo = { foto: 'zzcar OR qwfaro', formato: 'ordenador' };
const r = await crearBusqueda(todo).siguiente();
assert.deepEqual(r.fondos.map((f) => f.id), ['c1', 'c2']); // sin repetidos (ni el de Openverse)
assert.deepEqual([r.fin, r.avisos], [true, []]);
assert.equal(new URL(pedidas.find((p) => p.includes('openverse'))).searchParams.get('license'), 'cc0,pdm,by,by-sa');

// Con catálogo, se intercala y sigue en tandas; una foto a secas no lo usa.
const mezcla = crearBusqueda({ ...CATEGORIAS[0], foto: 'zzcar OR qwfaro', formato: 'ordenador' });
const primera = await mezcla.siguiente();
assert.deepEqual(primera.fondos.slice(0, 4).map((f) => f.id[0]), ['a', 'c', 'a', 'c']);
assert.equal(primera.fin, false);
assert.equal((await mezcla.siguiente()).fondos.length, 24);
assert.ok((await crearBusqueda({ ...todo, anime: [], tipo: 'foto' }).siguiente()).fondos.every((f) => f.id[0] !== 'a'));

// Commons falla: salen las fotos guardadas, se avisa y no se le vuelve a llamar en 30 segundos.
const ahora = Date.now;
falla = (host) => host === 'commons.wikimedia.org';
for (const [nombre, formato] of [['Abstracto', 'ordenador'], ['Música', 'movil'], ['Desiertos', 'movil'], ['Café', 'tableta']]) {
  pedidas = [];
  const { fondos, avisos } = await crearBusqueda({ ...CATEGORIAS.find((x) => x.nombre === nombre), museo: undefined, formato }).siguiente();
  assert.ok(fondos.length >= 8 && fondos.every((f) => f.id[0] === 'c' && f.autor && f.licenciaUrl !== undefined), nombre);
  assert.match(avisos.join(), /saturado/);
  assert.equal(pedidas.filter((p) => p.includes('commons.wikimedia.org')).length, nombre === 'Abstracto' ? 1 : 0, nombre);
}
const { deReserva } = await import('./fuentes.js');
assert.ok((await deReserva({ palabras: ['violin'], parte: 0.6, formato: 'movil' })).every((f) => /violin/i.test(f.titulo)));
const deReservas = (await crearBusqueda({ foto: 'desert', estricta: true }).siguiente()).fondos;
assert.ok(deReservas.length > 4);
assert.equal((await crearBusqueda({ foto: 'qwzz', estricta: true }).siguiente().catch(() => ({ fondos: [] }))).fondos.length, 0);
Date.now = () => ahora() + 31000;
pedidas = [];
await crearBusqueda({ foto: 'desert', estricta: true }).siguiente();
assert.equal(pedidas.filter((p) => p.includes('commons.wikimedia.org')).length, 1); // pasada la pausa, se prueba otra vez
Date.now = () => ahora() + 62000;

falla = () => true;
await assert.rejects(crearBusqueda({ foto: 'qwzz' }).siguiente());
Date.now = () => ahora() + 93000;
assert.equal((await crearBusqueda({ ...CATEGORIAS[0] }).siguiente()).fondos.filter((f) => f.id[0] === 'a').length, 24); // el catálogo no necesita red

falla = () => false;
pedidas = [];
assert.deepEqual(await crearBusqueda({ foto: 'x', tipo: 'anime' }).siguiente(), { fondos: [], fin: true, avisos: [] });
assert.equal(pedidas.length, 0);
const cancelada = new AbortController();
cancelada.abort();
await assert.rejects(crearBusqueda(todo, cancelada.signal).siguiente(), { name: 'AbortError' });
assert.equal(pedidas.length, 0);

// IA
assert.deepEqual(extraerObjeto('Claro:\n```json\n{"a":{"b":"}"}}\n``` y {"c":1}'), { a: { b: '}' } });
assert.deepEqual(
  validar({ respuesta: 'Vale', foto: 'red car filew:>1', anime: ['car', 'Noche ', 'cielo', 'mar'], tipo: 'x' }),
  { respuesta: 'Vale', foto: 'red car filew 1', anime: ['noche', 'cielo'], tipo: 'ambos', formato: null },
);
globalThis.fetch = async () => json({ error: { code: 'FREE_LIMIT', message: 'x Retry after 38s' } }, 402);
await assert.rejects(preguntar('lobos'), { espera: 38 });
let llamadas = 0;
let enviado;
globalThis.fetch = async (_, opciones) => {
  llamadas++;
  enviado = JSON.parse(opciones.body).messages;
  return json({ choices: [{ message: { content: '{"foto":"wolf","anime":["wolf"],"tipo":"foto"}' } }] });
};
await preguntar('lobos');
await preguntar('lobos');
assert.equal(llamadas, 1); // repetida sin historial: de memoria
const historia = [1, 2, 3, 4].map((n) => ({ pregunta: `p${n}`, respuesta: {} }));
await preguntar('más oscuro', historia);
assert.equal(enviado.length, 8); // sistema, 3 idas y vueltas y la nueva

// Formatos y tamaño
assert.ok(cabe(1920, 1080, 'ordenador') && !cabe(1919, 1080, 'ordenador') && !cabe(2000, 1900, 'ordenador'));
assert.ok(cabe(900, 1600, 'movil') && !cabe(900, 1599, 'movil') && !cabe(1600, 1700, 'movil'));
assert.ok(cabe(1900, 1900, 'tableta') && cabe(2000, 2400, 'tableta') && !cabe(1800, 1800, 'tableta') && !cabe(3000, 1900, 'tableta'));
assert.ok(!cabe(2000, 1200, 'ordenador', 2560) && cabe(3840, 2160, 'ordenador', 3840) && cabe(2000, 4000, 'movil', 3840));

assert.equal(validar({ respuesta: 'Busco a Goku', foto: 'pikachu' }).respuesta + validar({ foto: 'pikachu' }).foto, '');

// Categorías
assert.equal(CATEGORIAS[0].nombre, 'Todo');
assert.equal(new Set(CATEGORIAS.map((x) => x.nombre)).size, CATEGORIAS.length);
assert.deepEqual([...new Set(CATEGORIAS.map((x) => x.grupo))], ['Para empezar', 'Anime libre', 'Japón tradicional', 'Motor',
  'Naturaleza', 'Animales', 'Cielo y espacio', 'Lugares', 'Ambiente', 'Arte']);
for (const x of CATEGORIAS) {
  assert.ok(x.anime.every((tema) => TEMAS.includes(tema)), x.nombre);
  assert.ok(x.foto || x.ukiyo || x.tipo === 'anime' || x.nombre === 'Anime', x.nombre);
  assert.ok(![x.nombre, x.foto, x.fotoMovil ?? ''].some((t) => terminoProhibido(t) || conDueno(t)), x.nombre);
  if (x.tipo === 'anime') {
    for (const formato of ['ordenador', 'movil']) {
      assert.ok(delCatalogo({ temas: x.anime, formato }).length >= 1, `${x.nombre} ${formato}`);
    }
  }
}
for (const texto of [...CONOCIDAS, ...IDEAS, ...TEMAS]) assert.equal(terminoProhibido(texto) || conDueno(texto), false, texto);

// Erratas
for (const [mal, bien] of [['atadrecer', 'atardecer'], ['ferari', 'ferrari']]) {
  assert.equal(corregir(mal), bien, mal);
}
assert.match(corregir('montñas'), /^montanas?$/);
assert.equal(corregir('coche'), 'coche');
assert.equal(corregir('bal'), 'bal');

// Diccionario y relevancia
assert.deepEqual(traducir('un pingüino y el océano'), ['penguin', 'ocean']);
assert.deepEqual(traducir('relámpagos en París'), ['lightning', 'paris']);
assert.ok(puntos('Red car', 'x', ['red', 'car']) > puntos('x', 'red car', ['red', 'car']));
assert.equal(puntos('x', 'y', ['red', 'car']), -1);

// Sugerencias: ningún nombre con dueño
assert.ok(sugerir('montanas').includes('Montañas'));
assert.ok(sugerir('nevadas').includes('Montañas nevadas'));
assert.equal(sugerir('a', 3).length, 3);
assert.deepEqual([sugerir(''), sugerir('desnuda'), sugerir('narut'), sugerir('pokem')], [[], [], [], []]);
for (const texto of ['Naruto', 'fondos de Dragón Ball', 'pokémon', 'el castillo de Zelda', 'guardianes de la noche']) assert.ok(conDueno(texto), texto);
for (const texto of ['dragon', 'una pieza', 'mariposa', 'bola de nieve']) assert.ok(!conDueno(texto), texto);

// interpretar
const paginasWiki = {
  normalized: [], redirects: [{ from: 'Lince', to: 'Lynx (género)' }],
  pages: [{ title: 'Lynx (género)', langlinks: [{ title: 'Lynx' }] }],
};
let wikiCaida = false;
globalThis.fetch = async (direccion) => {
  pedidas.push(String(direccion));
  return wikiCaida ? json({}, 500) : json({ query: paginasWiki });
};
pedidas = [];
const lince = await interpretar('un lince en la nieve');
assert.deepEqual([lince.palabras, lince.corregido], [['lynx', 'snow'], null]);
assert.equal(pedidas.length, 1);

pedidas = [];
assert.deepEqual((await interpretar('coches de noche')).palabras, ['car', 'night']);
assert.equal(pedidas.length, 0);
assert.deepEqual(await interpretar('Gato en la nieev').then((x) => [x.palabras, x.corregido]), [['cat', 'snow'], 'gato en la nieve']);
wikiCaida = true;
assert.deepEqual((await interpretar('atadrecer')).palabras, ['sunset']);
wikiCaida = false;
pedidas = [];
assert.deepEqual(await interpretar('atadrecer', undefined, { tal_cual: true }).then((x) => [x.palabras, x.corregido]), [['atadrecer'], null]);
assert.equal(pedidas.length, 0);
const parada = new AbortController();
parada.abort();
await assert.rejects(interpretar('lince', parada.signal), { name: 'AbortError' });
assert.equal(validar({ formato: 'tableta' }).formato, 'tableta');

// Reserva: cada foto con autor, licencia libre y enlace; cada tema, con fondos en los tres formatos.
const { FOTOS, LICENCIAS } = await import('./reserva.js');
assert.equal(new Set(FOTOS.map(([id]) => id)).size, FOTOS.length);
for (const [id, ruta, ancho, alto, titulo, autor, licencia, temas] of FOTOS) {
  assert.ok(id > 0 && ancho > 0 && alto > 0 && titulo && autor && temas.length, ruta);
  assert.match(ruta, /^[0-9a-f]\/[0-9a-f]{2}\/[^/?#]+\.(jpe?g|png|webp)$/i);
  assert.match(licencia, /^(cc0|cc[ -]by([ -]sa)?($|[ -]\d)|cc[ -]sa|public domain|pd\b|no restrictions|attribution|gfdl|fal$|copyrighted free use)/i, ruta);
  assert.doesNotMatch(licencia, /\b(nc|nd)\b/i);
  assert.ok(licencia in LICENCIAS && temas.every((t) => CATEGORIAS.some((x) => x.nombre === t)), ruta);
}

// Ningún tema de fotos se queda vacío sin Commons (los japoneses tiran del museo de Cleveland).
for (const x of CATEGORIAS.filter((y) => y.tipo !== 'anime' && y.foto && !y.museo)) {
  for (const formato of ['ordenador', 'movil', 'tableta']) {
    const fondos = await deReserva({ nombre: x.nombre, palabras: [], parte: 0.01, formato });
    assert.ok(fondos.length >= 8, `${x.nombre} ${formato}: ${fondos.length}`);
  }
}

// Catálogo de anime
assert.equal(ANIME.length, 631);
for (const [archivo, ancho, alto, titulo, temas, autor, pag] of ANIME) {
  assert.ok(existsSync(new URL(`anime/${archivo}.jpg`, import.meta.url)), archivo);
  assert.ok(existsSync(new URL(`anime/mini/${archivo}.jpg`, import.meta.url)), archivo);
  assert.ok(ancho > 0 && alto > 0 && titulo && temas && AUTORES[autor], archivo);
  assert.ok(soloHttps(pag || AUTORES[autor].pagina), archivo);
  assert.ok(AUTORES[autor].autor && AUTORES[autor].licencia && soloHttps(AUTORES[autor].licenciaUrl), archivo);
}
const dibujos = delCatalogo({ temas: [] });
assert.equal(dibujos[0].autor, 'David Revoy');
assert.ok(CATEGORIAS.filter((x) => x.tipo === 'anime' && !x.museo).every((x) => delCatalogo({ temas: x.anime, formato: 'tableta' }).length >= 8));
assert.ok(dibujos.every((f) => f.id[0] === 'a' && f.autor && f.licencia && f.pagina && f.ancho / f.alto >= 1.2));
assert.ok(delCatalogo({ temas: [], minimo: 3840 }).every((f) => f.ancho >= 3840));
assert.deepEqual(delCatalogo({ temas: [] }).map((f) => f.id), dibujos.map((f) => f.id)); // mezcla estable
assert.equal(delCatalogo({ palabras: ['anime'] }).length, dibujos.length);
assert.equal(delCatalogo({ palabras: ['dibujos'] }).length, dibujos.length);
assert.ok(delCatalogo({ palabras: ['chica'] }).length > 100);
assert.ok(delCatalogo({ palabras: ['qwzz'] }).length === 0);
const nevadas = delCatalogo({ palabras: ['snow', 'night'] });
assert.ok(nevadas.length && /Nieve|Snow|Episode|Noche/.test(nevadas[0].titulo));

// Créditos
assert.deepEqual(['CC0 1.0', 'CC BY 4.0', 'CC BY-SA 4.0', 'Public domain', 'Dominio público'].map(selloDe), ['CC0', 'BY', 'BY-SA', 'DP', 'DP']);
const firmado = { titulo: 'Árbol, sí', autor: 'David Revoy', licencia: 'CC BY 4.0', pagina: 'https://x.test/a', ancho: 10, alto: 5 };
assert.equal(credito(firmado), 'Árbol, sí, David Revoy, CC BY 4.0, https://x.test/a');
assert.equal(nombreArchivo(firmado, 'jpg'), 'arbol-si-david-revoy-cc-by-4-0-10x5.jpg');
const jpeg = conComentario(new Uint8Array([0xff, 0xd8, 0xff, 0xd9]), 'ñ, b');
assert.deepEqual([...jpeg], [0xff, 0xd8, 0xff, 0xfe, 0, 7, 0xc3, 0xb1, 0x2c, 0x20, 0x62, 0xff, 0xd9]);
assert.deepEqual([...conComentario(new Uint8Array([0x89, 0x50]), 'x')], [0x89, 0x50]);

// Grabados de Commons
const estampa = (categorias, autor = 'Utagawa Hiroshige') => pagina(9, {}, { Artist: { value: autor }, Categories: { value: categorias }, LicenseShortName: { value: 'Public domain' } });
for (const vale of ['Hokusai Manga', 'Toy prints|Costumes of Japan', 'Posters|Characters']) {
  assert.ok(deCommons(estampa(vale), 'ordenador', [], 0, 1, true), vale);
}
for (const no of ['Shunga', 'Abuna-e', 'Erotic prints', 'Nude in art', 'Bathing in art', 'Cosplay', 'Pokémon']) {
  assert.equal(deCommons(estampa(no), 'ordenador', [], 0, 1, true), null, no);
}
for (const autor of ['', 'Unknown author', 'Anonymous']) assert.equal(deCommons(estampa('Prints', autor), 'ordenador', [], 0, 1, true), null);

// NASA y Cleveland
const deLaNasa = (datos = {}, medidas = {}) => ({
  data: [{ nasa_id: 'PIA 1', title: 'Spiral galaxy', description: 'A far galaxy', keywords: ['galaxy'], ...datos }],
  links: [
    { rel: 'canonical', href: 'https://images-assets.nasa.gov/image/a b~orig.jpg', width: 4000, height: 2500, ...medidas },
    { href: 'https://images-assets.nasa.gov/image/a~medium.jpg' }, { href: 'https://images-assets.nasa.gov/image/a~thumb.jpg' },
  ],
});
const n = deNasa(deLaNasa(), 'ordenador', ['galaxy']);
assert.deepEqual([n.id, n.autor, n.pagina], ['nPIA 1', 'NASA', 'https://images.nasa.gov/details/PIA%201']);
assert.match(n.original, /a%20b~orig\.jpg$/);
assert.ok(n.mini.includes('~medium') && n.muestra.includes('~thumb') && n.media === n.original);
for (const extra of [{ title: 'Crew portrait' }, { description: 'Copyright J. Doe' }, { secondary_creator: '© Ana' }, { photographer: 'SpaceX' }]) {
  assert.equal(deNasa(deLaNasa(extra), 'ordenador'), null);
}
assert.equal(deNasa(deLaNasa({}, { width: undefined }), 'ordenador'), null);
assert.equal(deNasa(deLaNasa({}, { href: 'https://x.test/a~orig.tif' }), 'ordenador'), null);
assert.equal(deNasa(deLaNasa(), 'ordenador', ['volcano']), null);
assert.equal(deNasa(deLaNasa(), 'movil'), null);

const cuadro = (extra = {}) => ({
  id: 7, title: 'Landscape with river', url: 'https://clevelandart.org/art/7', description: 'A <i>quiet</i> valley',
  creators: [{ description: 'Claude Monet (French, 1840–1926)' }],
  images: { web: { url: 'https://cma.test/w.jpg', width: '900', height: '600' }, print: { url: 'https://cma.test/p.jpg', width: '3400', height: '2200' } },
  ...extra,
});
const m = deCleveland(cuadro(), 'ordenador', ['monet']);
assert.deepEqual([m.id, m.autor, m.ancho, m.mini], ['m7', 'Claude Monet', 3400, 'https://cma.test/w.jpg']);
for (const extra of [{ title: 'Nude in a landscape' }, { description: 'Copyright estate' }, { tombstone: '<p>The Death of Adonis</p>' }, { images: { web: cuadro().images.web } }]) {
  assert.equal(deCleveland(cuadro(extra), 'ordenador'), null);
}

Date.now = () => ahora() + 200000; // ya sin pausa
// Tramos de Commons en móvil, NASA y museos en la búsqueda, tamaño mínimo y totales
globalThis.fetch = async (direccion) => {
  pedidas.push(String(direccion));
  const u = new URL(direccion);
  if (u.hostname === 'commons.wikimedia.org') return json({ query: { pages: [], searchinfo: { totalhits: 5 } } });
  if (u.hostname === 'images-api.nasa.gov') return json({ collection: { metadata: { total_hits: 1 }, items: [deLaNasa()] } });
  if (u.hostname === 'openaccess-api.clevelandart.org') return json({ info: { total: 1 }, data: [cuadro({ type: 'Print' }), cuadro({ id: 8, type: 'Ceramic' })] });
  return json({ page_count: 1, results: [] });
};
const enviadas = (host) => pedidas.map((p) => new URL(p)).filter((u) => u.hostname === host);
const alMuseo = () => enviadas('openaccess-api.clevelandart.org').map((u) => Object.fromEntries(u.searchParams));
const aCommons = () => enviadas('commons.wikimedia.org')[0].searchParams.get('gsrsearch');
pedidas = [];
assert.equal((await crearBusqueda({ foto: 'x', formato: 'movil' }).siguiente()).fin, true);
const tramos = enviadas('commons.wikimedia.org').map((u) => u.searchParams.get('gsrsearch'));
assert.equal(tramos.length, 3);
assert.ok(tramos[0].includes('filew:<3200 fileh:>3200') && tramos[2].includes('fileh:2400,3200'));
assert.ok(enviadas('commons.wikimedia.org').every((u) => u.searchParams.get('gsroffset') === '0'));

pedidas = [];
const espacio = await crearBusqueda({ foto: 'galaxy', estricta: true, minimo: 3840 }).siguiente();
assert.ok(espacio.fondos.some((f) => f.fuente === 'NASA') && espacio.fondos.every((f) => Math.max(f.ancho, f.alto) >= 3840));
assert.match(enviadas('commons.wikimedia.org')[0].searchParams.get('gsrsearch'), /filew:>3839/);

pedidas = [];
await crearBusqueda({ foto: 'monet painting', estricta: true }).siguiente();
assert.equal(enviadas('openaccess-api.clevelandart.org')[0].searchParams.get('q'), 'monet');
assert.deepEqual([alMuseo()[0].type, alMuseo()[0].department], ['Painting', undefined]);

pedidas = [];
const samurais = await crearBusqueda(CATEGORIAS.find((x) => x.nombre === 'Samuráis')).siguiente();
assert.deepEqual(samurais.fondos.map((f) => f.id), ['m7']); // la cerámica se queda fuera
assert.deepEqual([alMuseo()[0].department, alMuseo()[0].q, alMuseo()[0].type], ['Japanese Art', 'samurai', undefined]);
assert.match(aCommons(), /^filetype:bitmap deepcat:"Ukiyo-e" -deepcat:"Shunga" filew:>1919 samurai OR warrior$/);
assert.equal(enviadas('api.openverse.org').length, 0);
pedidas = [];
await crearBusqueda({ foto: 'ukiyo cat', estricta: true }).siguiente();
assert.equal(alMuseo()[0].q, 'cat');
assert.match(aCommons(), /Ukiyo-e.* cat$/);
pedidas = [];
await crearBusqueda(CATEGORIAS.find((x) => x.nombre === 'Dragones')).siguiente();
assert.equal(alMuseo()[0].q, 'dragon');
assert.match(aCommons(), /Ukiyo-e.* dragon$/);
pedidas = [];
await crearBusqueda({ foto: 'galaxy', estricta: true, tipo: 'anime' }).siguiente();
assert.equal(pedidas.length, 0);

const cifras = await totales();
assert.deepEqual(cifras, { commons: [5, true], nasa: [1, true], cleveland: [2, true], anime: [631, true] });
globalThis.fetch = async () => json({}, 500);
assert.equal(cifraPortada(await totales()), '690.000');

// Ni rastro de la fuente retirada.
const retirada = new RegExp(['dan' + 'booru', 'don' + 'mai', 'safe' + 'booru', 'rating' + ':g'].join('|'), 'i');
for (const archivo of readdirSync(new URL('.', import.meta.url))) {
  if (/\.(js|mjs|html|css|md|svg)$/.test(archivo)) {
    assert.doesNotMatch(readFileSync(new URL(archivo, import.meta.url), 'utf8'), retirada, archivo);
  }
}

console.log('Todo bien.');
