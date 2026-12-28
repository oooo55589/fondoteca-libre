// Interfaz. Los textos de las APIs solo entran con textContent.
import {
  CATEGORIAS, COLORES, cifraPortada, coloresDe, conComentario, conDueno, crearBusqueda, credito, esperar, interpretar,
  nombreArchivo, normalizar, selloDe, sugerir, terminoProhibido, totales, traducir,
} from './fuentes.js?v=3';
import { preguntar } from './ia.js?v=3';

const $ = (id) => document.getElementById(id);
const raiz = document.documentElement;
// tema.js lo fija al cargar: lo elegido con el botón o, si no, el ajuste del sistema.
const quieto = { get matches() { return 'quieto' in raiz.dataset; } };
const vertical = matchMedia('(orientation: portrait)');
const numero = new Intl.NumberFormat('es-ES');
const SOLO_APTOS = 'Aquí solo hay fondos aptos para todos. Prueba con otro tema.';
const CON_DUENOS = 'Aquí no hay series ni personajes con dueño. Te enseño fondos de estilo anime que sí se pueden usar.';

// ---------- Tono y tema ----------

let tono = 245;

function girarTono(nuevo) {
  if (nuevo == null) return;
  tono += ((((nuevo - tono) % 360) + 540) % 360) - 180; // camino corto
  raiz.style.setProperty('--h', tono.toFixed(1));
}

// Bytes RGBA de la imagen reducida a 24×24; null si no se puede leer (sin CORS).
function pixeles(img) {
  try {
    const lienzo = document.createElement('canvas');
    lienzo.width = lienzo.height = 24;
    const ctx = lienzo.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, 24, 24);
    return ctx.getImageData(0, 0, 24, 24).data;
  } catch {
    return null;
  }
}

// Tono medio (OKLab) de la imagen; los colores más vivos pesan más.
function tonoDe(img) {
  const data = pixeles(img);
  if (!data) return null;
  const lineal = (v) => (v / 255) ** 2.2;
  let a = 0;
  let b = 0;
  for (let i = 0; i < data.length; i += 4) {
    const [r, g, azul] = [lineal(data[i]), lineal(data[i + 1]), lineal(data[i + 2])];
    const l = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0514 * azul);
    const m = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * azul);
    const s = Math.cbrt(0.0883 * r + 0.2817 * g + 0.63 * azul);
    a += 1.978 * l - 2.4286 * m + 0.4506 * s;
    b += 0.0259 * l + 0.7828 * m - 0.8087 * s;
  }
  return Math.hypot(a, b) > 1 ? ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360 : null;
}

// Con CORS para poder leer el color; si la web no lo permite, sin él.
function cargarImagen(direccion, conCors = true) {
  const img = new Image();
  if (conCors) img.crossOrigin = 'anonymous';
  img.alt = '';
  img.src = direccion;
  return img.decode().then(() => img, (error) => {
    if (conCors) return cargarImagen(direccion, false);
    throw error;
  });
}

const botonesTema = document.querySelectorAll('.cambia-tema');
function pintarBotonTema() {
  const claro = raiz.dataset.tema === 'claro';
  for (const b of botonesTema) b.textContent = claro ? 'Modo oscuro' : 'Modo claro';
  document.querySelector('meta[name="theme-color"]').content = claro ? '#e8f1fa' : '#0b131d';
}
const cambiarTema = () => {
  const claro = raiz.dataset.tema !== 'claro';
  raiz.dataset.tema = claro ? 'claro' : 'oscuro';
  try { localStorage.setItem('libre-tema', raiz.dataset.tema); } catch { /* no se recuerda */ }
  pintarBotonTema();
};
for (const b of botonesTema) b.addEventListener('click', cambiarTema);
pintarBotonTema();

function pintarBotonMovimiento() {
  $('movimiento').textContent = quieto.matches ? 'Activar animaciones' : 'Quitar animaciones';
  $('pausa').hidden = quieto.matches;
}
$('movimiento').addEventListener('click', () => {
  raiz.toggleAttribute('data-quieto');
  try { localStorage.setItem('libre-quieto', quieto.matches ? 'si' : 'no'); } catch { /* no se recuerda */ }
  pintarBotonMovimiento();
});
pintarBotonMovimiento();

// ---------- Reloj ----------

const hora = new Intl.DateTimeFormat('es-ES', { hour: '2-digit', minute: '2-digit' });
const fecha = new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });

function ajustarReloj() {
  const reloj = $('reloj');
  reloj.style.fontSize = '';
  const sobra = reloj.scrollWidth / reloj.clientWidth;
  if (sobra > 1) reloj.style.fontSize = `${parseFloat(getComputedStyle(reloj).fontSize) / sobra}px`;
}

function darHora() {
  const ahora = new Date();
  const texto = hora.format(ahora);
  const dia = fecha.format(ahora);
  if ($('reloj').textContent !== texto) {
    $('reloj').textContent = texto;
    ajustarReloj();
  }
  $('fecha').textContent = dia;
  for (const e of document.querySelectorAll('[data-hora]')) e.textContent = texto;
  for (const e of document.querySelectorAll('[data-fecha]')) e.textContent = dia;
}
darHora();
setInterval(darHora, 1000);
addEventListener('resize', ajustarReloj);
document.fonts.ready.then(ajustarReloj);

// ---------- Portada ----------

const portada = { fondos: [], i: 0, tono: null, pausada: false, visible: true, turno: 0, reloj: 0, control: null };

function programar() {
  clearTimeout(portada.reloj);
  portada.reloj = setTimeout(() => {
    const puede = !portada.pausada && !quieto.matches && portada.visible && !document.hidden
      && document.activeElement !== $('campo') && !$('visor').open;
    if (puede) enPortada(portada.i + 1);
    else programar();
  }, 9000);
}

async function enPortada(destino, paso = 1) {
  const n = portada.fondos.length;
  if (!n) return;
  const turno = ++portada.turno;
  const i = ((destino % n) + n) % n;
  const fondo = portada.fondos[i];
  let img;
  try {
    img = await cargarImagen(fondo.media);
  } catch {
    if (turno !== portada.turno) return;
    portada.fondos.splice(i, 1);
    enPortada(paso > 0 ? i : i - 1, paso);
    return;
  }
  if (turno !== portada.turno) return;
  portada.i = i;
  const viejas = [...$('lienzo').children];
  $('lienzo').append(img);
  portada.tono = tonoDe(img);
  if (!$('visor').open) girarTono(portada.tono);
  $('credito').textContent = `${fondo.titulo}, de ${fondo.autor} (${fondo.fuente}), ${fondo.licencia}`;
  $('credito').href = fondo.pagina || fondo.original;
  $('credito').hidden = false;
  const quitar = () => viejas.forEach((v) => v.remove());
  if (quieto.matches || !viejas.length) quitar();
  else {
    const campo = $('campo').getBoundingClientRect();
    const marco = $('lienzo').getBoundingClientRect();
    const centro = `${campo.x + campo.width / 2 - marco.x}px ${campo.y + campo.height / 2 - marco.y}px`;
    img.animate([{ clipPath: `circle(0% at ${centro})` }, { clipPath: `circle(150% at ${centro})` }],
      { duration: 1100, easing: 'cubic-bezier(.6, 0, .3, 1)' }).finished.then(quitar, quitar);
  }
  programar();
}

async function cargarPortada() {
  portada.control?.abort();
  const control = portada.control = new AbortController();
  try {
    const formato = vertical.matches ? 'movil' : 'ordenador';
    const { fondos } = await crearBusqueda({ ...CATEGORIAS[0], formato }, control.signal).siguiente();
    if (control.signal.aborted) return;
    // Primero el catálogo propio, con David Revoy delante.
    const orden = (f) => (f.autor === 'David Revoy' ? 2 : f.id.startsWith('a') ? 1 : 0);
    portada.fondos = fondos.sort((a, b) => orden(b) - orden(a));
    enPortada(0);
  } catch {
    // Sin fondos, la portada se queda con su degradado.
  }
}

$('antes').addEventListener('click', () => enPortada(portada.i - 1, -1));
$('despues').addEventListener('click', () => enPortada(portada.i + 1));
$('pausa').addEventListener('click', () => {
  portada.pausada = !portada.pausada;
  $('pausa').setAttribute('aria-label', portada.pausada ? 'Reanudar el cambio de fondos' : 'Pausar el cambio de fondos');
  $('icono-pausa').setAttribute('d', portada.pausada ? 'M8 5l11 7-11 7z' : 'M9 5v14M15 5v14');
});
// El fondo se mueve un poco con el ratón, como si estuviera detrás del cristal.
$('portada').addEventListener('pointermove', (e) => {
  if (quieto.matches || e.pointerType !== 'mouse') return;
  $('lienzo').style.translate = `${(0.5 - e.clientX / innerWidth) * 28}px ${(0.5 - e.clientY / innerHeight) * 18}px`;
});
new IntersectionObserver(([e]) => { portada.visible = e.isIntersecting; }, { threshold: 0.25 }).observe($('portada'));
vertical.addEventListener('change', cargarPortada);

// ---------- Galería ----------

let formato = vertical.matches ? 'movil' : 'ordenador';
let lista = [];
let spec = CATEGORIAS[0];
let busqueda = null;
let control = null;
let cargando = false;
let fin = false;
let minimo = 0;
let color = '';

// Parte de la miniatura que tiene que ser del color pedido; blanco y negro piden media imagen.
const UMBRAL_COLOR = 0.18;
const UMBRAL_BLANCO_NEGRO = 0.5;
// Los textos de estado que se pueden pisar: los avisos de la IA no.
const DE_LA_CUENTA = /^($|Buscando|\d|No hay)/;

const estado = (texto, pensando = false) => {
  $('estado').textContent = texto;
  $('estado').classList.toggle('pensando', pensando);
  $('cuenta').textContent = '';
};

function marcarFormato() {
  $('galeria').dataset.formato = formato;
  for (const b of document.querySelectorAll('[data-formato][aria-pressed]')) {
    b.setAttribute('aria-pressed', b.dataset.formato === formato);
  }
}

// Cancela la búsqueda en curso y vacía la galería.
function vaciar() {
  control?.abort();
  control = new AbortController();
  busqueda = null;
  cargando = fin = false;
  lista = [];
  $('galeria').replaceChildren();
  $('avisos').textContent = '';
  $('cercanos').replaceChildren();
  $('mas').hidden = true;
  marcarFormato();
}

function mostrar(nuevo) {
  spec = nuevo;
  vaciar();
  busqueda = crearBusqueda({ ...spec, formato, minimo }, control.signal);
  return cargarMas();
}

async function tieneColor(fondo, id) {
  const img = await Promise.race([cargarImagen(fondo.muestra), esperar(6000, control.signal)]).catch(() => null);
  const datos = img && pixeles(img);
  return Boolean(datos) && coloresDe(datos)[id] >= (id === 'blanco' || id === 'negro' ? UMBRAL_BLANCO_NEGRO : UMBRAL_COLOR);
}

async function cargarMas() {
  if (!busqueda || cargando || fin) return;
  const mia = busqueda;
  const filtro = color;
  cargando = true;
  $('mas').disabled = true;
  if (!lista.length && DE_LA_CUENTA.test($('estado').textContent)) estado('Buscando fondos…');
  let puestos = 0;
  let avisos = [];
  let fallo = false;
  // Con color se descarta mucho: se piden más tandas hasta juntar 12.
  for (let tanda = 0; tanda < (filtro ? 6 : 1) && !fin && puestos < 12; tanda++) {
    let resultado;
    try {
      resultado = await mia.siguiente();
    } catch {
      fallo = true;
    }
    if (mia !== busqueda) return;
    if (fallo) break;
    // De 24 en 24, para que el plazo de cada miniatura no se gaste esperando turno.
    const lote = filtro ? 24 : resultado.fondos.length;
    for (let i = 0; i < resultado.fondos.length; i += lote) {
      let fondos = resultado.fondos.slice(i, i + lote);
      if (filtro) {
        const vale = await Promise.all(fondos.map((f) => tieneColor(f, filtro)));
        if (mia !== busqueda) return;
        fondos = fondos.filter((_, j) => vale[j]);
      }
      lista.push(...fondos);
      $('galeria').append(...fondos.map(crearPieza));
      puestos += fondos.length;
      pasosVisor();
    }
    fin = resultado.fin;
    avisos = resultado.avisos;
  }
  cargando = false;
  $('mas').disabled = false;
  $('mas').hidden = fin;
  $('avisos').textContent = !fallo ? avisos.join(' ')
    : lista.length ? 'Las fuentes de fotos no responden ahora. Pulsa «Cargar más fondos» en un rato.'
      : 'No se ha podido buscar. Revisa tu conexión y vuelve a intentarlo.';
  if (DE_LA_CUENTA.test($('estado').textContent)) {
    if (lista.length) estado(`${numero.format(lista.length)} fondos`);
    else if (fallo) estado('');
    else if (minimo || color) estado(`No hay fondos ${fin ? '' : 'todavía '}con ese tamaño o color.`);
    else estado(fin ? 'No hay fondos para eso. Prueba con otras palabras.' : 'No hay fondos todavía. Pulsa «Cargar más fondos».');
  }
  if (!lista.length && !fallo) ofrecerSalidas();
  if (puestos && !fallo && $('centinela').getBoundingClientRect().top < innerHeight + 600) cargarMas();
}

function botonSuelto(texto, alPulsar) {
  const boton = document.createElement('button');
  boton.type = 'button';
  boton.className = 'boton';
  boton.textContent = texto;
  boton.addEventListener('click', alPulsar);
  return boton;
}

// Sin resultados: quitar los filtros o, si no hay, temas cercanos a lo pedido.
function ofrecerSalidas() {
  if (minimo || color) {
    $('cercanos').replaceChildren(botonSuelto('Quitar filtros', () => filtrar(0, '')));
    return;
  }
  if (!fin) return;
  const pedido = $('titulo').textContent;
  let temas = sugerir(pedido).filter((t) => normalizar(t) !== normalizar(pedido)).slice(0, 5);
  if (!temas.length) temas = CATEGORIAS.slice(1, 6).map((c) => c.nombre);
  $('cercanos').replaceChildren(...temas.map((t) => botonSuelto(t, () => elegirTema(t))));
}

function enlaceExterno(href, texto) {
  const enlace = document.createElement('a');
  Object.assign(enlace, { href, textContent: texto, target: '_blank', rel: 'noopener noreferrer' });
  return enlace;
}

// Tarjeta: la imagen es un botón y, encima, su firma (licencia y autor enlazado al origen).
function crearPieza(fondo) {
  const pieza = document.createElement('div');
  pieza.className = 'pieza';
  pieza.dataset.id = fondo.id;
  pieza.style.setProperty('--r', (fondo.ancho / fondo.alto || 1.6).toFixed(3));
  const boton = document.createElement('button');
  boton.type = 'button';
  boton.setAttribute('aria-label', `${fondo.titulo}, de ${fondo.autor}, ${fondo.ancho} por ${fondo.alto}`);
  const img = document.createElement('img');
  img.alt = '';
  img.loading = 'lazy';
  img.decoding = 'async';
  img.src = fondo.mini;
  const propia = lista;
  img.addEventListener('error', () => {
    if (fondo.fuente === 'Openverse' && img.src !== fondo.original) {
      img.src = fondo.original;
      return;
    }
    pieza.remove();
    const i = propia.indexOf(fondo);
    if (i < 0 || ($('visor').open && actual() === fondo)) return;
    propia.splice(i, 1);
    if (visor.lista === propia && i < visor.i) visor.i--;
    if (propia === lista && /^\d/.test($('estado').textContent)) estado(`${numero.format(lista.length)} fondos`);
    pasosVisor();
  });
  boton.append(img);
  boton.addEventListener('click', () => abrirVisor(fondo, pieza));
  const firma = document.createElement('div');
  firma.className = 'firma';
  const sello = document.createElement('span');
  sello.className = 'sello';
  sello.textContent = selloDe(fondo.licencia);
  sello.title = fondo.licencia;
  firma.append(sello, enlaceExterno(fondo.pagina || fondo.original, fondo.autor));
  pieza.append(boton, firma);
  return pieza;
}

new IntersectionObserver(([e]) => { if (e.isIntersecting) cargarMas(); }, { rootMargin: '600px' }).observe($('centinela'));
$('mas').addEventListener('click', cargarMas);

// ---------- Búsquedas ----------

let controlIA = null;
let historial = [];

// Cada petición nueva del usuario cancela la anterior, incluida la IA y su cuenta atrás.
function nuevaPeticion(titulo, conIA = false) {
  controlIA?.abort();
  controlIA = new AbortController();
  vaciar();
  estado('');
  $('titulo').textContent = titulo;
  $('panel-ia').hidden = !conIA;
  $('frase').textContent = '';
  $('entendido').textContent = '';
  $('aviso-portada').textContent = '';
  $('correccion').hidden = true;
  for (const b of document.querySelectorAll('[data-categoria]')) {
    const activa = b.dataset.categoria === titulo;
    b.setAttribute('aria-pressed', activa);
    // Cuando ya se ha ensanchado. No se usa scrollIntoView porque también movería la página.
    if (activa && b.parentElement === $('categorias')) setTimeout(() => aLaVista(b), 400);
  }
  return controlIA.signal;
}

const bajar = () => $('fondos').scrollIntoView({ behavior: quieto.matches ? 'auto' : 'smooth' });

function aLaVista(boton) {
  const marco = $('categorias').getBoundingClientRect();
  const { left, right } = boton.getBoundingClientRect();
  if (left < marco.left) $('categorias').scrollLeft -= marco.left - left;
  else if (right > marco.right) $('categorias').scrollLeft += right - marco.right;
}

// Lo que tiene dueño no se busca en ningún sitio.
function sinDuenos() {
  estado(CON_DUENOS);
  return mostrar({ tipo: 'anime', anime: [] });
}

async function porPalabras(texto, signal, tal_cual = false) {
  const { palabras, corregido } = await interpretar(texto, signal, { tal_cual });
  signal.throwIfAborted();
  if (conDueno(palabras.join(' '))) {
    sinDuenos();
    return;
  }
  mostrar({
    foto: palabras.join(' '), buscar: [normalizar(texto), ...palabras],
    tipo: /\b(anime|manga)\b/.test(normalizar(texto)) ? 'anime' : 'ambos', estricta: true,
  });
  if (corregido) {
    $('corregido').textContent = `He buscado “${corregido}”.`;
    $('tal-cual').textContent = `Buscar “${texto}” tal cual`;
    $('tal-cual').onclick = () => {
      const nueva = nuevaPeticion(texto);
      estado('Buscando fondos…');
      porPalabras(texto, nueva, true).catch(() => {});
    };
    $('correccion').hidden = false;
  }
}

async function conIA(texto, previo) {
  const signal = nuevaPeticion(texto, true);
  bajar();
  historial = previo;
  let porEspera = false;
  const intento = async () => {
    const r = await preguntar(texto, previo, signal);
    signal.throwIfAborted();
    const { anime, tipo } = r;
    historial = [...previo, { pregunta: texto, respuesta: r }].slice(-3);
    formato = r.formato ?? formato;
    estado('');
    $('correccion').hidden = true; // era de la búsqueda por palabras de la espera
    $('frase').textContent = r.respuesta;
    const busca = [tipo !== 'anime' && r.foto, ...(tipo !== 'foto' ? anime : [])].filter(Boolean);
    $('entendido').textContent = busca.length
      ? `He entendido que busque ${busca.join(', ')}, para ${{ movil: 'móvil', tableta: 'tableta' }[formato] ?? 'ordenador'}.` : '';
    // Sin temas del catálogo, se busca en él por las palabras.
    await mostrar({
      foto: r.foto, tipo, estricta: true,
      ...(anime.length ? { anime } : { buscar: traducir(r.foto || texto) }),
    });
  };

  try {
    estado('La IA está pensando…', true);
    try {
      await intento();
    } catch (error) {
      if (signal.aborted) return;
      if (!error.espera) throw error;
      porEspera = true;
      await porPalabras(`${previo.at(-1)?.respuesta.foto ?? ''} ${texto}`, signal);
      estado('Esto es una búsqueda por palabras. La IA gratuita responde una vez cada 45 segundos:');
      for (let s = error.espera; s > 0; s--) {
        $('cuenta').textContent = `te contesto en ${s} s`;
        await esperar(1000, signal);
      }
      $('cuenta').textContent = 'preguntando ahora…';
      await intento();
    }
  } catch {
    if (signal.aborted) return;
    if (!porEspera) await porPalabras(texto, signal).catch(() => {});
    if (!signal.aborted) estado('Esto es una búsqueda por palabras, no de la IA: ahora no ha podido contestar.');
  }
}

function pedir(texto, modo, previo = []) {
  if (!texto) return;
  if (terminoProhibido(texto)) {
    $('aviso-portada').textContent = SOLO_APTOS;
    if (!$('panel-ia').hidden) $('frase').textContent = SOLO_APTOS;
    return;
  }
  document.activeElement?.blur();
  if (conDueno(texto) || conDueno(traducir(texto).join(' '))) {
    nuevaPeticion('Estilo anime');
    sinDuenos();
    bajar();
    return;
  }
  if (modo === 'ia') {
    conIA(texto, previo);
    return;
  }
  if (!traducir(texto).length) {
    $('aviso-portada').textContent = 'Escribe qué quieres ver, por ejemplo «lluvia de noche».';
    return;
  }
  const signal = nuevaPeticion(texto);
  estado('Buscando fondos…');
  bajar();
  porPalabras(texto, signal).catch(() => {});
}

$('buscador').addEventListener('submit', (e) => {
  e.preventDefault();
  cerrarSugerencias();
  pedir($('campo').value.trim(), e.submitter?.value ?? 'palabras');
});
$('cambio').addEventListener('submit', (e) => {
  e.preventDefault();
  const texto = $('campo-cambio').value.trim();
  $('campo-cambio').value = '';
  pedir(texto, 'ia', historial);
});

function elegirCategoria(categoria) {
  nuevaPeticion(categoria.nombre);
  mostrar(categoria);
}

// Un tema suelto: su categoría si la hay; si no, se busca por palabras.
function elegirTema(nombre) {
  const categoria = CATEGORIAS.find((c) => c.nombre === nombre);
  if (!categoria) {
    pedir(nombre, 'palabras');
    return;
  }
  document.activeElement?.blur();
  elegirCategoria(categoria);
  bajar();
}

function botonCategoria(categoria, alPulsar) {
  const boton = document.createElement('button');
  boton.type = 'button';
  boton.textContent = boton.dataset.categoria = categoria.nombre;
  boton.setAttribute('aria-pressed', categoria === CATEGORIAS[0]);
  boton.addEventListener('click', alPulsar);
  return boton;
}

const grupos = new Map();
for (const categoria of CATEGORIAS) {
  $('categorias').append(botonCategoria(categoria, () => elegirCategoria(categoria)));
  if (!grupos.has(categoria.grupo)) {
    const grupo = document.createElement('section');
    const titulo = document.createElement('h3');
    titulo.textContent = categoria.grupo;
    grupo.append(titulo);
    grupos.set(categoria.grupo, grupo);
    $('grupos').append(grupo);
  }
  grupos.get(categoria.grupo).append(botonCategoria(categoria, () => {
    $('indice').hidePopover();
    elegirCategoria(categoria);
    bajar();
  }));
}

$('subir').addEventListener('click', () => {
  $('campo').focus({ preventScroll: true });
  scrollTo({ top: 0, behavior: quieto.matches ? 'auto' : 'smooth' });
});

for (const boton of document.querySelectorAll('button[data-formato]')) {
  boton.addEventListener('click', async () => {
    if (boton.dataset.formato === formato) return;
    formato = boton.dataset.formato;
    // Con la IA pensando no hay búsqueda que repetir: se usará el formato nuevo al llegar.
    const repetir = busqueda !== null;
    if (document.startViewTransition && !quieto.matches) {
      await document.startViewTransition(vaciar).updateCallbackDone;
    }
    if (repetir) mostrar(spec);
    else marcarFormato();
  });
}

// ---------- Filtros ----------

for (const [id, nombre, muestra] of COLORES) {
  const boton = document.createElement('button');
  boton.type = 'button';
  boton.dataset.color = id;
  boton.setAttribute('aria-label', nombre);
  boton.setAttribute('aria-pressed', 'false');
  boton.title = nombre;
  const pantalla = document.createElement('i');
  pantalla.style.background = muestra;
  boton.append(pantalla);
  $('colores').append(boton);
}

function filtrar(nuevoMinimo, nuevoColor) {
  if (nuevoMinimo === minimo && nuevoColor === color) return;
  minimo = nuevoMinimo;
  color = nuevoColor;
  for (const b of document.querySelectorAll('button[data-minimo]')) b.setAttribute('aria-pressed', Number(b.dataset.minimo) === minimo);
  for (const b of document.querySelectorAll('button[data-color]')) b.setAttribute('aria-pressed', b.dataset.color === color);
  // Con la IA pensando no hay búsqueda que repetir: se usarán al llegar.
  if (busqueda) mostrar(spec);
}
for (const b of document.querySelectorAll('button[data-minimo]')) b.addEventListener('click', () => filtrar(Number(b.dataset.minimo), color));
for (const b of document.querySelectorAll('button[data-color]')) b.addEventListener('click', () => filtrar(minimo, b.dataset.color));

// ---------- Sugerencias ----------

const combo = { opciones: [], activa: -1 };

function senalar(i) {
  combo.activa = i;
  [...$('sugerencias').children].forEach((li, j) => li.setAttribute('aria-selected', j === i));
  if (i < 0) $('campo').removeAttribute('aria-activedescendant');
  else {
    $('campo').setAttribute('aria-activedescendant', `sugerencia-${i}`);
    // La lista es absoluta: solo se desplaza ella.
    const li = $('sugerencias').children[i];
    const caja = $('sugerencias');
    if (li.offsetTop < caja.scrollTop) caja.scrollTop = li.offsetTop;
    else if (li.offsetTop + li.offsetHeight > caja.scrollTop + caja.clientHeight) caja.scrollTop = li.offsetTop + li.offsetHeight - caja.clientHeight;
  }
}

function abrirLista(abierta) {
  $('sugerencias').hidden = !abierta;
  $('campo').setAttribute('aria-expanded', abierta);
}

function pintarSugerencias() {
  $('sugerencias').replaceChildren(...combo.opciones.map((texto, i) => {
    const li = document.createElement('li');
    li.id = `sugerencia-${i}`;
    li.setAttribute('role', 'option');
    li.textContent = texto;
    li.addEventListener('click', () => elegirSugerencia(texto));
    return li;
  }));
  abrirLista(combo.opciones.length > 0);
  senalar(combo.activa);
}

function cerrarSugerencias() {
  abrirLista(false);
  senalar(-1);
}

function sugerirAlEscribir() {
  const texto = $('campo').value.trim();
  combo.activa = -1;
  combo.opciones = texto.length < 2 ? [] : sugerir(texto);
  pintarSugerencias();
}

function elegirSugerencia(texto) {
  $('campo').value = texto;
  cerrarSugerencias();
  elegirTema(texto);
}

$('campo').addEventListener('input', sugerirAlEscribir);
$('campo').addEventListener('blur', cerrarSugerencias);
$('campo').addEventListener('keydown', (e) => {
  const abierta = !$('sugerencias').hidden;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    if (!abierta) sugerirAlEscribir();
    const n = combo.opciones.length;
    if (!n) return;
    if (e.key === 'ArrowDown') senalar((combo.activa + 1) % n);
    else senalar(combo.activa <= 0 ? n - 1 : combo.activa - 1);
  } else if (e.key === 'Enter' && abierta && combo.activa >= 0) {
    e.preventDefault();
    elegirSugerencia(combo.opciones[combo.activa]);
  } else if (e.key === 'Escape') {
    // En un campo de búsqueda, Escape borraría lo escrito.
    e.preventDefault();
    cerrarSugerencias();
  } else if (e.key === 'Tab') cerrarSugerencias();
});
// Sin esto, pulsar la lista quitaría el foco del campo y se cerraría antes del clic.
$('sugerencias').addEventListener('pointerdown', (e) => e.preventDefault());

// ---------- Visor ----------

const visor = { lista: [], i: 0, pieza: null };
const actual = () => visor.lista[visor.i];
function pasosVisor() {
  $('visor-antes').disabled = visor.i === 0;
  $('visor-despues').disabled = visor.i >= visor.lista.length - 1;
}
const piezaDe = (fondo) => [...$('galeria').children].find((p) => p.dataset.id === fondo.id);


async function pintarVisor() {
  const f = actual();
  const vigente = () => $('visor').open && actual() === f;
  const grande = $('grande');
  grande.alt = `${f.titulo}, de ${f.autor}`;
  grande.onerror = () => { grande.onerror = null; grande.src = f.original; };
  grande.src = f.mini;
  $('visor-titulo').textContent = f.titulo;
  $('d-autor').textContent = f.autor;
  $('d-resolucion').textContent = `${f.ancho} × ${f.alto}`;
  if (f.licenciaUrl) $('d-licencia').replaceChildren(enlaceExterno(f.licenciaUrl, f.licencia));
  else $('d-licencia').textContent = f.licencia;
  $('d-ia').hidden = !f.ia;
  $('d-adaptada').hidden = !f.adaptada;
  $('d-fuente').textContent = f.fuente;
  $('abrir').href = f.original;
  $('ver').hidden = !f.pagina;
  $('ver').href = f.pagina;
  $('ver').textContent = `Ver en ${f.fuente}`;
  $('descargar').textContent = 'Descargar';
  $('descargar').disabled = false;
  $('estado-descarga').replaceChildren();
  pasosVisor();

  cargarImagen(f.mini).then((img) => { if (vigente()) girarTono(tonoDe(img)); }, () => {});
  if (f.media !== f.mini) {
    const media = new Image();
    media.src = f.media;
    media.decode().then(() => { if (vigente()) grande.src = f.media; }, () => {});
  }
}

function abrirVisor(fondo, pieza) {
  Object.assign(visor, { lista, i: lista.indexOf(fondo), pieza });
  if (visor.i < 0) return;
  const abrir = () => {
    $('visor').showModal();
    pintarVisor();
  };
  if (!document.startViewTransition || quieto.matches) {
    abrir();
    return;
  }
  const origen = pieza.querySelector('img');
  origen.style.viewTransitionName = 'foto';
  const transicion = document.startViewTransition(() => {
    origen.style.viewTransitionName = '';
    $('grande').style.viewTransitionName = 'foto';
    abrir();
  });
  const limpiar = () => { $('grande').style.viewTransitionName = ''; };
  transicion.finished.then(limpiar, limpiar);
}

function mover(paso) {
  const i = visor.i + paso;
  if (i < 0 || i >= visor.lista.length) return;
  visor.i = i;
  pintarVisor();
  if (visor.lista === lista && i >= lista.length - 3) cargarMas();
}

$('visor-antes').addEventListener('click', () => mover(-1));
$('visor-despues').addEventListener('click', () => mover(1));
$('cerrar').addEventListener('click', () => $('visor').close());
$('visor').addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') mover(-1);
  else if (e.key === 'ArrowRight') mover(1);
});
$('visor').addEventListener('close', () => {
  (piezaDe(actual()) ?? visor.pieza)?.querySelector('button').focus();
  girarTono(portada.tono);
});

let toque = null;
$('escena').addEventListener('pointerdown', (e) => { toque = e.pointerType === 'touch' ? e : null; });
$('escena').addEventListener('pointerup', (e) => {
  if (!toque) return;
  const dx = e.clientX - toque.clientX;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - toque.clientY)) mover(dx > 0 ? -1 : 1);
  toque = null;
});

for (const boton of document.querySelectorAll('.vistas button')) {
  boton.addEventListener('click', () => {
    $('escena').dataset.vista = boton.dataset.vista;
    for (const b of document.querySelectorAll('.vistas button')) b.setAttribute('aria-pressed', b === boton);
  });
}

$('descargar').addEventListener('click', async () => {
  const f = actual();
  const vigente = () => actual() === f;
  $('descargar').disabled = true;
  $('descargar').textContent = 'Descargando…';
  try {
    const res = await fetch(f.original, { cache: 'reload' });
    if (!res.ok) throw new Error(res.status);
    let blob = await res.blob();
    const extension = /\.(jpe?g|png|webp|avif|gif)$/i.exec(new URL(f.original, location.href).pathname)?.[1]
      ?? blob.type.split('/')[1]?.replace('jpeg', 'jpg') ?? 'jpg';
    const texto = credito(f.pagina ? f : { ...f, pagina: new URL(f.original, location.href).href });
    // El crédito viaja dentro del archivo (solo en JPEG).
    blob = new Blob([conComentario(new Uint8Array(await blob.arrayBuffer()), texto)], { type: blob.type });
    const enlace = document.createElement('a');
    enlace.href = URL.createObjectURL(blob);
    enlace.download = nombreArchivo(f, extension.toLowerCase());
    enlace.click();
    setTimeout(() => URL.revokeObjectURL(enlace.href), 60000);
    if (vigente()) {
      $('descargar').textContent = 'Descargado';
      const copiar = botonSuelto('Copiar crédito', () => navigator.clipboard.writeText(texto)
        .then(() => { copiar.textContent = 'Crédito copiado'; }, () => { copiar.textContent = 'Selecciona el texto y cópialo'; }));
      $('estado-descarga').replaceChildren(texto, document.createElement('br'), copiar);
    }
  } catch {
    window.open(f.original, '_blank', 'noopener,noreferrer');
    if (vigente()) {
      $('descargar').textContent = 'Descargar';
      $('estado-descarga').textContent = 'No se ha podido descargar aquí. He intentado abrir la imagen en otra pestaña; si no aparece, pulsa «Abrir original».';
    }
  }
  if (vigente()) $('descargar').disabled = false;
});

// ---------- Pie ----------

async function contar() {
  const porFuente = await totales();
  const { commons, nasa, cleveland, anime } = porFuente;
  const cifra = ([n, leida]) => `${numero.format(n)}${leida ? '' : ' (cifra del 28-12-2026; ahora no se ha podido leer)'}`;
  $('totales').textContent = `Fondoteca Libre busca en vivo en ${cifra(commons)} fotos de calidad, valiosas o destacadas de Wikimedia Commons, `
    + `${cifra(cleveland)} cuadros y grabados japoneses del Museo de Arte de Cleveland y `
    + `${cifra(nasa)} imágenes de la NASA (muchas son de gente, actos o gráficos y no valen de fondo). `
    + `Además tiene ${numero.format(anime[0])} imágenes de estilo anime propias del catálogo, revisadas a mano; parte está hecha con IA. `
    + 'Openverse rellena huecos y no se cuenta.';
  $('cuantas').textContent = `Más de ${cifraPortada(porFuente)} imágenes con permiso`;
}

contar();
cargarPortada();
mostrar(spec);
