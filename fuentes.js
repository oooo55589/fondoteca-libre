// APIs de imágenes y lógica pura. Sin DOM: también se importa desde Node.
import { ANIME, AUTORES } from './anime.js?v=3';

// c(nombre, búsqueda de fotos, temas del catálogo de anime, tipo, extras)
// tipo 'foto' no usa nunca el catálogo; en los demás, [] es el catálogo entero.
const c = (nombre, foto, anime, tipo = 'ambos', extra) => ({ nombre, foto, anime, tipo, ...extra });
const soloFoto = (nombre, foto, extra) => c(nombre, foto, [], 'foto', extra);
// Arte japonés: `museo` busca en Cleveland y `ukiyo` entre los grabados de Commons (en lugar de en las fotos).
const japones = (nombre, museo, ukiyo) => soloFoto(nombre, '', { museo, ukiyo });
// Commons tiene pocos coches verticales: en móvil se buscan más marcas. «car» a secas trae calles y torres con coches aparcados.
const COCHE_MOVIL = { fotoMovil: 'porsche OR ferrari OR lamborghini OR corvette OR mclaren OR maserati OR bugatti OR roadster OR cabriolet' };

export const CATEGORIAS = Object.entries({
  'Para empezar': [
    c('Todo', 'landscape', []), c('Anime', '', [], 'anime'),
    c('Naturaleza', 'nature landscape', ['naturaleza']), c('Ciudades', 'city skyline', ['ciudad']),
    soloFoto('Coches', 'porsche OR ferrari OR lamborghini', COCHE_MOVIL),
    soloFoto('Minimalista', 'minimalism OR minimalist OR silhouette'),
  ],
  'Anime libre': [
    c('Paisaje anime', '', ['naturaleza'], 'anime'), c('Ciudad anime', '', ['ciudad'], 'anime'),
    c('Noche anime', '', ['noche'], 'anime'), c('Cielos anime', '', ['cielo'], 'anime'),
    c('Personajes originales', '', ['personajes'], 'anime'), c('Fantasía', '', ['fantasia'], 'anime'),
    c('Brujas y magia', '', ['magia'], 'anime'), c('Dragones', '', ['dragones'], 'anime', { museo: 'dragon', ukiyo: 'dragon' }),
    c('Chibi', '', ['chibi'], 'anime'), c('Interiores anime', '', ['interior'], 'anime'),
    c('Futuro y cyberpunk', '', ['futuro'], 'anime'), c('Flores anime', '', ['flores'], 'anime'),
    c('Tinta japonesa', '', ['tinta'], 'anime'),
  ],
  'Japón tradicional': [
    japones('Grabado japonés', 'landscape', 'landscape OR view OR station'), japones('Samuráis', 'samurai', 'samurai OR warrior'),
    japones('Kimonos y teatro', 'actor', 'actor OR kabuki OR geisha OR beauty'), japones('Monte Fuji', 'fuji', 'fuji'),
    japones('Olas y mar japonés', 'wave', 'wave OR sea OR bay'), japones('Pájaros y flores', 'bird', 'bird OR flower OR crane'),
  ],
  Motor: [
    soloFoto('Coches clásicos', '"classic car" OR oldtimer', { fotoMovil: 'oldtimer OR cadillac OR chevrolet OR "classic car" OR "classic cars" OR "vintage car" OR "veteran cars"' }),
    soloFoto('Motos', 'motorcycle'), soloFoto('Aviones', 'aircraft'),
    soloFoto('Trenes', 'train locomotive'), soloFoto('Barcos', 'sailing ship'),
  ],
  Naturaleza: [
    soloFoto('Montañas', 'mountain'), c('Mar', 'sea coast', ['mar']),
    soloFoto('Bosques', 'forest'), soloFoto('Cascadas', 'waterfall'),
    soloFoto('Lagos', 'lake'), soloFoto('Desiertos', 'desert dunes', { fotoMovil: 'desert OR dunes OR sahara' }),
    soloFoto('Volcanes', 'volcano'), c('Flores', 'flower', ['flores']),
    c('Otoño', 'autumn', ['otono']), c('Cerezos', 'cherry blossom', ['cerezos']),
    c('Nieve', 'snow', ['nieve']),
  ],
  Animales: [
    soloFoto('Animales', 'wildlife'), c('Gatos', 'cat', ['gatos']),
    soloFoto('Perros', 'dog'), soloFoto('Lobos', 'wolf'),
    soloFoto('Felinos', 'tiger OR lion OR leopard'), soloFoto('Pájaros', 'bird'),
    soloFoto('Mariposas', 'butterfly'), soloFoto('Vida marina', 'underwater fish'),
    soloFoto('Caballos', 'horse'),
  ],
  'Cielo y espacio': [
    soloFoto('Espacio', 'galaxy', { nasa: 'galaxy' }),
    soloFoto('Planetas', 'planet', { nasa: 'planet' }),
    soloFoto('Auroras', 'aurora'), soloFoto('Luna', 'moon'),
    c('Noche estrellada', 'starry sky', ['noche', 'cielo']), c('Nubes', 'clouds sky', ['cielo']),
    soloFoto('Atardeceres', 'sunset'), soloFoto('Tormentas', 'thunderstorm OR lightning'),
  ],
  Lugares: [
    c('Japón', 'japan', ['japon']), soloFoto('Arquitectura', 'architecture'),
    soloFoto('Castillos', 'castle'), soloFoto('Puentes', 'bridge'),
    soloFoto('Faros', 'lighthouse'), c('Calles', 'street night', ['ciudad']),
  ],
  Ambiente: [
    c('Cyberpunk', 'neon city night', ['futuro']), soloFoto('Lluvia', 'rain'),
    c('Acogedor', 'fireplace OR candle', ['interior']), soloFoto('Café', 'coffee cup'),
    soloFoto('Música', '"musical instrument" OR piano OR guitar OR violin OR organ'), c('Navidad', 'christmas', ['navidad']),
    soloFoto('Halloween', 'halloween OR pumpkin'),
  ],
  Arte: [
    soloFoto('Pintura clásica', 'landscape painting', { museo: 'landscape' }),
    soloFoto('Abstracto', 'abstract'), soloFoto('Macro', '"macro photographs" OR "close-up photographs" OR "focus stacking"'),
  ],
}).flatMap(([grupo, lista]) => lista.map((categoria) => ({ ...categoria, grupo })));

export const normalizar = (texto) => String(texto ?? '').toLowerCase()
  .normalize('NFD').replace(/\p{M}/gu, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

// ---------- Filtro seguro (siempre puesto) ----------

const PROHIBIDAS = new Set(`
nude nudes nudity nudism naked nsfw porn porno pornography pornographic erotic erotica sex sexual sexually sexy
hentai ecchi shunga abuna topless bottomless breast breasts boob boobs underboob sideboob nipple nipples areola areolae cleavage
underwear panties panty pantyshot pantsu lingerie bra brassiere thong garter bikini bikinis swimsuit swimsuits
swimwear leotard ass butt buttocks thigh thighs crotch cameltoe upskirt navel midriff genitals penis pussy vagina
undressing seductive provocative suggestive fetish bondage stripper prostitute loli lolicon shota shotacon
blood bloody bleeding gore gory guro corpse corpses cadaver cadavers decapitation beheading dismemberment
mutilation suicide
desnudo desnuda desnudos desnudas desnudez sexo pornografia pornografico erotico erotica eroticos eroticas
sensual tetas pechos senos pezones culo culos nalgas muslos escote bragas tanga lenceria sujetador banador
banadores biquini biquinis pene vulva sangre sangriento sangrienta cadaveres decapitado decapitada descuartizado
violacion suicidio prostituta
`.trim().split(/\s+/));
const FRASES = [' ropa interior ', ' bathing suit ', ' traje de bano '];

export function terminoProhibido(texto) {
  const limpio = normalizar(texto);
  return limpio.split(' ').some((p) => PROHIBIDAS.has(p)) || FRASES.some((f) => ` ${limpio} `.includes(f));
}

// ---------- Series, personajes y juegos con dueño ----------

// Frases enteras o palabras que no pueden ser otra cosa, ya normalizadas.
const CON_DUENO = new RegExp(`\\b(${`naruto|sasuke|itachi|kakashi|goku|vegeta|dragon ball|bola de dragon|one piece|luffy|zoro|pokemon|
pikachu|charizard|zelda|genshin|honkai|hatsune|miku|ghibli|totoro|chihiro|mononoke|spirited away|demon slayer|kimetsu|
guardianes de la noche|tanjiro|nezuko|jujutsu kaisen|gojo satoru|sukuna|attack on titan|ataque a los titanes|
shingeki no kyojin|my hero academia|chainsaw man|sailor moon|evangelion|gundam|frieren|caballeros del zodiaco|
saint seiya|mario|kirby|sonic|minecraft|final fantasy|elden ring|hollow knight|league of legends|disney|mickey mouse|
pixar|marvel|spider man|spiderman|batman|superman|star wars|harry potter|hello kitty`.replace(/\n/g, '')})s?\\b`);
export const conDueno = (texto) => CON_DUENO.test(normalizar(texto));
// Fan art, cosplay y muñecos, además de los nombres de arriba.
const FAN = /\b(fan ?art|cosplay(er)?|costume|anime|manga|mascot|(?<!chinese |japanese )character|video ?game|toy|figurine|action figure|nintendo|godzilla|lego)s?\b/;
const esDeOtro = (texto) => FAN.test(normalizar(texto)) || conDueno(texto);

// ---------- Palabras ----------

const VACIAS = new Set(`mejor vertical horizontal telefono pc a al algo ano anos bajo busca buscame como con dame de del donde el en es esta este estilo
fondo fondos foto fotos imagen imagenes la las lo los mas me mi movil muy o ordenador pantalla para pero
pon por que quiero se sin sobre su tipo un una unas unos ver y`.split(/\s+/));

// «clave:traducción», separadas por «|». Las claves van con tildes porque se enseñan como sugerencias.
const pares = (texto) => texto.split('|').map((par) => par.trim().split(':'));

const COMUNES = pares(`
coche:car|carro:car|auto:car|coche deportivo:sports car|deportivo:sports|carrera:race|moto:motorcycle|
motocicleta:motorcycle|avión:aircraft|barco:ship|velero:sailboat|tren:train|bici:bicycle|bicicleta:bicycle|
cohete:rocket|nave:spaceship|noche:night|nocturno:night|día:day|amanecer:sunrise|atardecer:sunset|ocaso:sunset|
lluvia:rain|lluvioso:rain|tormenta:storm|rayo:lightning|nieve:snow|nevado:snow|hielo:ice|niebla:fog|nube:cloud|
arcoíris:rainbow|cielo:sky|cielo estrellado:starry sky|sol:sun|luna:moon|estrella:star|estrellado:starry|
espacio:space|galaxia:galaxy|vía láctea:milky way|planeta:planet|nebulosa:nebula|universo:universe|
astronauta:astronaut|aurora:aurora|montaña:mountain|cordillera:mountains|volcán:volcano|colina:hill|valle:valley|
desierto:desert|playa:beach|mar:sea|océano:ocean|ola:wave|isla:island|costa:coast|faro:lighthouse|lago:lake|
río:river|cascada:waterfall|bosque:forest|selva:jungle|árbol:tree|hoja:leaf|campo:field|pradera:meadow|
jardín:garden|flor:flower|rosa:rose|girasol:sunflower|cerezo:cherry|flor cerezo:cherry blossoms|seta:mushroom|
hongo:mushroom|naturaleza:nature|paisaje:landscape|primavera:spring|verano:summer|otoño:autumn|invierno:winter|
gato:cat|gatito:kitten|perro:dog|cachorro:puppy|lobo:wolf|zorro:fox|león:lion|tigre:tiger|oso:bear|
caballo:horse|ciervo:deer|elefante:elephant|mono:monkey|conejo:rabbit|pájaro:bird|ave:bird|águila:eagle|
búho:owl|pez:fish|ballena:whale|delfín:dolphin|tiburón:shark|mariposa:butterfly|animal:animal|dragón:dragon|
unicornio:unicorn|fénix:phoenix|fantasía:fantasy|magia:magic|mago:wizard|bruja:witch|hada:fairy|
caballero:knight|guerrero:warrior|samurái:samurai|ninja:ninja|robot:robot|espada:sword|castillo:castle|
ciudad:city|pueblo:village|calle:street|puente:bridge|edificio:building|rascacielos:skyscraper|torre:tower|
iglesia:church|catedral:cathedral|templo:temple|ruina:ruins|casa:house|cabaña:cabin|arquitectura:architecture|
japón:japan|japonés:japanese|japonesa:japanese|neón:neon|luz:light|fuego:fire|fuego artificial:fireworks|
agua:water|rojo:red|roja:red|azul:blue|verde:green|amarillo:yellow|morado:purple|violeta:purple|naranja:orange|
negro:black|negra:black|blanco:white|blanca:white|dorado:golden|plateado:silver|oscuro:dark|oscura:dark|
colorido:colorful|porche:porsche|clásico:classic|antiguo:old|moderno:modern|futuro:future|futurista:futuristic|
minimalista:minimalist|abstracto:abstract|relajante:calm|tranquilo:calm|solitario:lonely|instinto:instinct|
montaña nevada:snowy mountain|volando:flying|luna llena:full moon|moto deportiva:sport motorcycle|triste:sad|
chica:girl|chico:boy|videojuego:video game|fútbol:football|música:music|guitarra:guitar|libro:book|café:coffee|
automóvil:car|vehículo:vehicle|bólido:race car|superdeportivo:supercar|todoterreno:off-road|camión:truck|
tractor:tractor|helicóptero:helicopter|submarino:submarine|globo:hot air balloon|metro:subway|carretera:road|
camino:path|autopista:highway|anochecer:dusk|crepúsculo:dusk|madrugada:night|alba:sunrise|medianoche:night|
bruma:fog|neblina:fog|relámpago:lightning|trueno:lightning|arena:sand|duna:dune|acantilado:cliff|cueva:cave|
glaciar:glacier|iceberg:iceberg|coral:coral|arrecife:reef|medusa:jellyfish|pulpo:octopus|tortuga:turtle|
pingüino:penguin|panda:panda|koala:koala|jirafa:giraffe|cebra:zebra|ardilla:squirrel|rana:frog|serpiente:snake|
araña:spider|abeja:bee|colibrí:hummingbird|loro:parrot|flamenco:flamingo|pavo real:peacock|dinosaurio:dinosaur|
tulipán:tulip|lavanda:lavender|loto:lotus|orquídea:orchid|margarita:daisy|cactus:cactus|palmera:palm tree|
bambú:bamboo|musgo:moss|helecho:fern|viñedo:vineyard|trigo:wheat|molino:windmill|granja:farm|plaza:square|
mercado:market|biblioteca:library|tejado:roof|ventana:window|puerta:door|escalera:stairs|reloj:clock|
lámpara:lamp|vela:candle|hoguera:campfire|chimenea:fireplace|humo:smoke|burbuja:bubble|gota:water drop|
reflejo:reflection|sombra:shadow|silueta:silhouette|geometría:geometric|geométrico:geometric|patrón:pattern|
textura:texture|degradado:gradient|mármol:marble|madera:wood|oro:gold|plata:silver|diamante:diamond|
cristal:glass|corazón:heart|calavera:skull|ángel:angel|demonio:demon|vampiro:vampire|sirena:mermaid|
hombre lobo:werewolf|gigante:giant|princesa:princess|rey:king|reina:queen|pirata:pirate|vaquero:cowboy|
soldado:soldier|mecha:mecha|androide:android|alienígena:alien|extraterrestre:alien|ovni:ufo|
estación espacial:space station|agujero negro:black hole|eclipse:eclipse|marte:mars|júpiter:jupiter|
saturno:saturn|tierra:earth|cometa:comet|meteorito:meteor|navidad:christmas|halloween:halloween|
calabaza:pumpkin|comida:food|fruta:fruit|fresa:strawberry|sushi:sushi|ramen:ramen|pastel:cake|tarta:cake|
helado:ice cream|té:tea|baloncesto:basketball|tenis:tennis|ajedrez:chess|piano:piano|violín:violin|
batería:drums|auriculares:headphones|acogedor:cozy|pintura:painting|cuadro:painting|arte:art|
impresionismo:impressionism|grabado:engraving|retro:retro|vintage:vintage|pixel:pixel|frío:cold|calor:hot|gris:gray|
turquesa:turquoise|marrón:brown|parís:paris|londres:london|roma:rome|tokio:tokyo|kioto:kyoto|venecia:venice|
egipto:egypt|españa:spain|italia:italy|francia:france|noruega:norway|islandia:iceland|suiza:switzerland|
grecia:greece
`);
const CLAVES = COMUNES.map(([clave]) => clave);
const DICCIONARIO = Object.fromEntries(COMUNES.map(([clave, valor]) => [normalizar(clave), valor]));

// Marcas de coches y motos: se entienden tal cual.
export const CONOCIDAS = 'Ferrari|Lamborghini|Porsche|Mustang|Nissan Skyline|BMW|Audi|McLaren|Bugatti|Ducati|Yamaha|Kawasaki'.split('|');

export const IDEAS = `Ciudad de noche|Bosque con niebla|Playa al atardecer|Coches clásicos|Gato durmiendo|Lluvia en la ventana|
Cielo estrellado|Montañas nevadas|Samurái bajo la lluvia|Coches clásicos de noche|Faro en la tormenta|Cabaña en la nieve|
Cerezos en flor|Aurora boreal|Vía láctea sobre el desierto|Calle con neones|Castillo entre nubes|Dragón en la montaña|
Lobo en la nieve|Cascada en la selva|Lago al amanecer|Isla tropical|Campo de lavanda|Campo de girasoles|
Otoño en el bosque|Puente con niebla|Rascacielos de noche|Planeta con anillos|Astronauta en el espacio|Luna llena|
Medusas en el mar|Ballena en el océano|Moto deportiva|Avión entre nubes|Tren en la montaña|Velero al atardecer|
Café y lluvia|Hoguera en la noche|Templo japonés|Ciudad futurista|Degradado minimalista`
  .split('|').map((t) => t.trim());

// Lo que se entiende tal cual, sin traducir.
const SABIDAS = new Set([
  ...Object.values(DICCIONARIO), ...CONOCIDAS,
  ...CATEGORIAS.flatMap((x) => [x.nombre, x.foto.replaceAll(' OR ', ' '), ...x.anime]),
].flatMap((t) => normalizar(t).split(' ')).filter(Boolean));

const singulares = (p) => [p, p.replace(/s$/, ''), p.replace(/es$/, ''), p.replace(/ces$/, 'z')];
const buscarEntrada = (formas) => formas.find((v) => Object.hasOwn(DICCIONARIO, v));
const sabida = (p) => /^\d+$/.test(p) || singulares(p).some((f) => SABIDAS.has(f));

// Trozos de la frase ya traducidos, con las posiciones que ocupan; las vacías se quitan.
function analizar(palabras) {
  const quedan = palabras.map((p, i) => [p, i]).filter(([p]) => !VACIAS.has(p));
  const segmentos = [];
  for (let k = 0; k < quedan.length; k++) {
    const [p, desde] = quedan[k];
    const sig = quedan[k + 1];
    const frase = sig && buscarEntrada(singulares(p).flatMap((a) => singulares(sig[0]).map((b) => `${a} ${b}`)));
    const clave = frase || buscarEntrada(singulares(p));
    segmentos.push({
      desde, hasta: (frase ? sig[1] : desde) + 1, en: (clave ? DICCIONARIO[clave] : p).split(' '),
      conocida: Boolean(clave) || sabida(p),
    });
    if (frase) k++;
  }
  return segmentos;
}

// Devuelve las palabras en inglés; las que no están en el diccionario pasan tal cual.
export const traducir = (texto) => analizar(normalizar(texto).split(' ').filter(Boolean)).flatMap((s) => s.en);

// ---------- Erratas y sugerencias ----------

// Damerau-Levenshtein: cambiar dos letras de sitio cuenta 1.
function distancia(a, b) {
  const d = [...Array(a.length + 1)].map((_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}

const margen = (t) => (t.length >= 7 ? 2 : t.length >= 4 ? 1 : 0);
const sinVaciasAlBorde = (partes) => {
  const a = partes.findIndex((p) => !VACIAS.has(normalizar(p)));
  const b = partes.findLastIndex((p) => !VACIAS.has(normalizar(p)));
  return a < 0 ? [] : partes.slice(a, b + 1);
};

// Forma normalizada -> cómo se escribe. Lleva palabras sueltas y frases enteras («dragon ball»).
const VOCABULARIO = new Map();
for (const texto of [...CLAVES, ...Object.values(DICCIONARIO), ...CONOCIDAS, ...CATEGORIAS.map((x) => x.nombre)]) {
  const partes = sinVaciasAlBorde(texto.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean));
  for (const forma of [partes.join(' '), ...partes]) {
    const clave = normalizar(forma);
    if (clave && !VACIAS.has(clave) && !VOCABULARIO.has(clave)) VOCABULARIO.set(clave, forma);
  }
}

// ¿Se llega a la entera solo con añadir letras?
const faltan = (corta, entera) => {
  let i = 0;
  for (const l of entera) if (l === corta[i]) i++;
  return i === corta.length;
};

// La palabra o frase más parecida del vocabulario, o la misma si no hay ninguna cerca.
export function corregir(palabra) {
  const p = normalizar(palabra);
  const max = margen(p);
  if (!max || VOCABULARIO.has(p)) return p;
  const cuantas = p.split(' ').length;
  let mejor = p;
  let nota = Infinity;
  for (const candidata of VOCABULARIO.keys()) {
    const diferencia = Math.abs(candidata.length - p.length);
    if (diferencia > max || candidata.split(' ').length !== cuantas) continue;
    const d = distancia(p, candidata);
    // Menos erratas; luego misma primera letra; luego si solo faltan letras («nive» es «nieve», no «nave»); luego longitud.
    const suya = d * 100 + (candidata[0] === p[0] ? 0 : 10) + (faltan(p, candidata) ? 0 : 1 + diferencia);
    if (d <= max && suya < nota) [mejor, nota] = [candidata, suya];
  }
  return mejor;
}

const mayuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);

export function sugerir(texto, max = 6) {
  const q = normalizar(texto);
  if (!q || terminoProhibido(q)) return [];
  const vistas = new Map();
  for (const opcion of [...CATEGORIAS.map((x) => x.nombre), ...CONOCIDAS, ...CLAVES, ...IDEAS]) {
    const n = normalizar(opcion);
    if (vistas.has(n)) continue;
    const orden = n.startsWith(q) ? 0
      : ` ${n}`.includes(` ${q}`) ? 1
        : q.length >= 3 && n.includes(q) ? 2
          : q.length >= 4 && [-1, 0, 1].some((x) => distancia(q, n.slice(0, q.length + x)) <= margen(q)) ? 3 : -1;
    if (orden >= 0) vistas.set(n, [orden, mayuscula(opcion)]);
  }
  return [...vistas.values()].sort(([a, x], [b, y]) => a - b || x.length - y.length).slice(0, max).map(([, t]) => t);
}

// ---------- Red ----------

const COMMONS = 'https://commons.wikimedia.org/w/api.php';
const OPENVERSE = 'https://api.openverse.org/v1/images/';
const NASA = 'https://images-api.nasa.gov/search';
const CLEVELAND = 'https://openaccess-api.clevelandart.org/api/artworks/';
const WIKIPEDIA = 'https://es.wikipedia.org/w/api.php';
// Imágenes de calidad, valiosas y destacadas.
const CALIDAD = 'filetype:bitmap haswbstatement:P6731=Q63348069|P6731=Q63348040|P6731=Q63348049';
// Grabados japoneses: casi todo dominio público.
const UKIYOE = 'filetype:bitmap deepcat:"Ukiyo-e" -deepcat:"Shunga"';

// shortcut: sin AbortSignal.any (navegadores antiguos) no hay plazo, solo cancelación.
export const conPlazo = (signal, ms) => (AbortSignal.any
  ? AbortSignal.any([AbortSignal.timeout(ms), ...(signal ? [signal] : [])])
  : signal);

const url = (base, parametros) => `${base}?${new URLSearchParams(parametros)}`;

async function pedirJson(direccion, signal) {
  const res = await fetch(direccion, { signal: conPlazo(signal, 15000) });
  if (!res.ok) throw Object.assign(new Error(`Error ${res.status}`), { status: res.status });
  return res.json();
}

export const esperar = (ms, signal) => new Promise((resolver, rechazar) => {
  signal?.throwIfAborted();
  const cortar = () => { clearTimeout(reloj); rechazar(signal.reason); };
  const reloj = setTimeout(() => { signal?.removeEventListener('abort', cortar); resolver(); }, ms);
  signal?.addEventListener('abort', cortar, { once: true });
});

// ---------- Entender lo escrito ----------

// Títulos de la Wikipedia en español que podrían explicar las palabras desconocidas.
function titulosDe(originales, sinResolver) {
  const titulos = new Map(); // título -> [desde, hasta]
  for (let n = 1; n <= 4; n++) {
    for (let desde = 0; desde + n <= originales.length; desde++) {
      const trozo = originales.slice(desde, desde + n);
      if (!sinResolver(desde, desde + n) || sinVaciasAlBorde(trozo).length !== n) continue;
      for (const forma of [trozo, trozo.map((p) => p.replace(/(?<=..)s$/, '')), trozo.map((p) => p.replace(/(?<=..)es$/, ''))]) {
        for (const titulo of [mayuscula(forma.join(' ')), forma.map(mayuscula).join(' ')]) {
          if (titulos.size < 40 && !titulos.has(titulo)) titulos.set(titulo, [desde, desde + n]);
        }
      }
    }
  }
  return titulos;
}

async function wikipedia(titulos, signal) {
  const { query } = await pedirJson(url(WIKIPEDIA, {
    action: 'query', format: 'json', formatversion: 2, origin: '*', redirects: 1, prop: 'langlinks|pageprops',
    ppprop: 'disambiguation', lllang: 'en', lllimit: 50, titles: [...titulos.keys()].join('|'),
  }), signal);
  const saltos = (lista) => new Map((lista ?? []).map((x) => [x.from, x.to]));
  const normalizados = saltos(query?.normalized);
  const redirigidos = saltos(query?.redirects);
  const paginas = new Map((query?.pages ?? []).map((p) => [p.title, p]));
  return [...titulos].flatMap(([titulo, [desde, hasta]]) => {
    const normal = normalizados.get(titulo) ?? titulo;
    const pagina = paginas.get(redirigidos.get(normal) ?? normal);
    if (!pagina || pagina.missing || pagina.pageprops?.disambiguation !== undefined) return [];
    const ingles = normalizar(String(pagina.langlinks?.[0]?.title ?? '').replace(/\(.*?\)/g, '').split(/[:–]/)[0]);
    const en = ingles.split(' ').slice(0, 4);
    // Si en inglés es la misma palabra no se ha aprendido nada, y puede ser una errata («nive» es un río).
    return ingles && ingles !== normalizar(titulo) && !terminoProhibido(ingles) ? [{ desde, hasta, en }] : [];
  });
}

// Sustituye los trozos entre desde y hasta, si caben enteros y alguno seguía sin entenderse.
function sustituir(segmentos, nuevo) {
  const tocados = segmentos.filter((s) => s.desde < nuevo.hasta && s.hasta > nuevo.desde);
  if (!tocados.some((s) => !s.conocida) || tocados.some((s) => s.desde < nuevo.desde || s.hasta > nuevo.hasta)) return false;
  segmentos.splice(segmentos.indexOf(tocados[0]), tocados.length, { ...nuevo, conocida: true });
  return true;
}

// Lo escrito por el usuario -> palabras en inglés. tal_cual: sin Wikipedia ni corregir erratas.
export async function interpretar(texto, signal, { tal_cual = false } = {}) {
  const originales = String(texto).normalize('NFC').toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  const tokens = originales.map(normalizar);
  const segmentos = analizar(tokens);
  const sinResolver = (desde = 0, hasta = tokens.length) => segmentos.some((s) => !s.conocida && s.desde < hasta && s.hasta > desde);

  signal?.throwIfAborted();
  const escrito = [...originales];
  let corregidas = false;
  if (!tal_cual && sinResolver()) {
    let hallados = [];
    try {
      hallados = await wikipedia(titulosDe(originales, sinResolver), signal);
    } catch {
      signal?.throwIfAborted(); // un fallo aquí no impide buscar
    }
    // Gana la frase más larga.
    for (const hallado of hallados.sort((a, b) => (b.hasta - b.desde) - (a.hasta - a.desde))) sustituir(segmentos, hallado);
  }
  if (!tal_cual && sinResolver()) {
    for (let n = 4; n > 0; n--) {
      for (let desde = 0; desde + n <= tokens.length; desde++) {
        const trozo = tokens.slice(desde, desde + n);
        if (!sinResolver(desde, desde + n) || sinVaciasAlBorde(trozo).length !== n) continue;
        const frase = trozo.join(' ');
        const bien = corregir(frase);
        if (bien === frase || terminoProhibido(bien)) continue;
        const en = traducir(bien);
        if (!en.length || terminoProhibido(en.join(' ')) || !sustituir(segmentos, { desde, hasta: desde + n, en })) continue;
        escrito.splice(desde, n, VOCABULARIO.get(bien), ...Array(n - 1).fill(''));
        corregidas = true;
      }
    }
  }
  signal?.throwIfAborted();
  return { palabras: segmentos.flatMap((s) => s.en), corregido: corregidas ? escrito.filter(Boolean).join(' ') : null };
}

// ---------- Catálogo de anime ----------

export const TEMAS = [...new Set(ANIME.flatMap((fila) => fila[4].split(' ')))];
const TEMA_PALABRAS = {
  chibi: 'cute kawaii mono', cielo: 'sky cloud clouds nube nubes', ciudad: 'city street alley town village calle callejon pueblo',
  comida: 'food merienda dulce cake coffee cafe', dragones: 'dragon', fantasia: 'fantasy castle castillo',
  flores: 'flower flor rose garden jardin', futuro: 'future futuristic cyberpunk neon robot', gatos: 'cat gato kitten gatito',
  interior: 'indoor room habitacion cozy acogedor library house casa', japon: 'japan japanese', magia: 'magic witch bruja wizard mago',
  mar: 'sea ocean oceano beach playa wave ola', naturaleza: 'nature landscape paisaje forest bosque mountain montana tree arbol',
  cerezos: 'cherry blossom sakura cerezo', navidad: 'christmas', nieve: 'snow winter invierno', noche: 'night moon luna star estrella',
  otono: 'autumn fall leaf hoja', personajes: 'girl chica boy chico character personaje', pixel: 'retro', tinta: 'ink kimono japanese japonesa',
};
const COMODINES = new Set(['anime', 'manga', 'dibujo', 'ilustracion']);

function deAnime([archivo, ancho, alto, titulo, , n, pagina]) {
  const { autor, licencia, licenciaUrl, fuente, ia, pagina: suya } = AUTORES[n];
  const original = `anime/${archivo}.jpg`;
  const mini = `anime/mini/${archivo}.jpg`;
  return {
    id: `a${archivo}`, fuente, titulo, autor, licencia, licenciaUrl, pagina: pagina || suya, ia: Boolean(ia), adaptada: n > 0,
    original, mini, muestra: mini, media: original, ancho, alto,
  };
}

// Con `palabras` (búsqueda libre) basta casar una; si no, hacen falta todos los `temas`.
export function delCatalogo({ temas = [], palabras, formato = 'ordenador', minimo = 0 }) {
  const claves = palabras && [...new Set(palabras.flatMap((p) => normalizar(p).split(' ')))].filter((p) => p && !VACIAS.has(p));
  const notas = new Map();
  const valen = ANIME.filter((fila) => {
    // Sin lado mínimo: las hechas con IA son pequeñas. El filtro de 2K o 4K sí cuenta.
    if (!cabe(fila[1], fila[2], formato, minimo, false)) return false;
    const suyos = fila[4].split(' ');
    if (!claves) return temas.every((t) => suyos.includes(t));
    const texto = new Set(normalizar(`${fila[3]} ${fila[4]} ${suyos.map((t) => TEMA_PALABRAS[t]).join(' ')}`).split(' '));
    notas.set(fila, claves.filter((p) => singulares(p).some((f) => COMODINES.has(f) || texto.has(f))).length);
    return notas.get(fila) > 0;
  });
  // Las series van seguidas en el catálogo: se recorre a saltos (primos) y una de cada cinco es de David Revoy.
  const salto = valen.length % 101 ? 101 : 103;
  const mezcla = valen.map((_, i) => valen[(i * salto) % valen.length]);
  const revoy = mezcla.filter((fila) => fila[5]);
  const resto = mezcla.filter((fila) => !fila[5]);
  const orden = [];
  while (revoy.length || resto.length) orden.push(((orden.length % 5 === 0 && revoy.length) || !resto.length ? revoy : resto).shift());
  if (claves) orden.sort((a, b) => notas.get(b) - notas.get(a));
  return orden.map(deAnime);
}

// ---------- Créditos ----------

export const credito = (f) => `${f.titulo}, ${f.autor}, ${f.licencia}, ${new URL(f.pagina || f.original, 'https://x.invalid/').href}`;

export function selloDe(licencia) {
  if (/cc0/i.test(licencia)) return 'CC0';
  if (/\bby[- ]sa\b/i.test(licencia)) return 'BY-SA';
  if (/\bcc[- ]by\b/i.test(licencia)) return 'BY';
  if (/public domain|dominio p|^pd\b/i.test(licencia)) return 'DP';
  return /nasa/i.test(licencia) ? 'NASA' : 'Libre';
}

export function nombreArchivo(f, extension) {
  const limpio = (t, n) => normalizar(t).replace(/ /g, '-').slice(0, n).replace(/-$/, '');
  return `${[limpio(f.titulo, 60) || 'fondo', limpio(f.autor, 40), limpio(f.licencia, 30)].filter(Boolean).join('-')}-${f.ancho}x${f.alto}.${extension}`;
}

// Mete el crédito dentro de un JPEG, como comentario (COM) justo detrás de SOI. Si no es JPEG, no lo toca.
export function conComentario(bytes, texto) {
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return bytes;
  const dentro = new TextEncoder().encode(texto).subarray(0, 65533);
  const largo = dentro.length + 2;
  const salida = new Uint8Array(bytes.length + largo + 2);
  salida.set([0xff, 0xd8, 0xff, 0xfe, largo >> 8, largo & 255]);
  salida.set(dentro, 6);
  salida.set(bytes.subarray(2), 6 + dentro.length);
  return salida;
}

// ---------- Cada API a Fondo ----------

export function soloHttps(direccion) {
  try {
    const { protocol, href } = new URL(direccion);
    return protocol === 'https:' ? href : '';
  } catch {
    return '';
  }
}

const ENTIDADES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

export const aTexto = (html) => String(html ?? '')
  .replace(/<(style|script)\b[\s\S]*?<\/\1>/gi, ' ')
  .replace(/<[^>]*>/g, ' ')
  .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (todo, e) => {
    if (e[0] !== '#') return ENTIDADES[e.toLowerCase()] ?? todo;
    const n = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : Number(e.slice(1));
    return n <= 0x10ffff ? String.fromCodePoint(n) : todo;
  })
  .replace(/\s+/g, ' ').trim();

const recortar = (t, n = 90) => (t.length > n ? `${t.slice(0, n - 1).trim()}…` : t);

// Categorías de Commons de fotos que no son un fondo: retratos y grupos de gente, planos, letreros, aparatos,
// y lo que se llama como un coche sin serlo (el escultor Ettore Ferrari, la torre Porsche Design).
const FOTO_NO_SIRVE = /personality rights|group photographs|portrait photographs|diagrams|\bmaps\b|logos|smartphones|\bsigns\b|posters|documents|screenshots|stamps|lenses|on white background|\bseats?\b|speedometers?|dashboards?|steering wheels?|\bgauges?\b|ettore ferrari|da ferrari|piazza ferrari|porsche design|flugmotor/i;

// ¿La foto va de lo que se busca? Commons también encuentra palabras sueltas en licencias y descripciones.
// Plurales y derivados de la palabra pedida, no nombres que empiezan igual («rain» no es «Rainer»).
const FINALES = /^(e?s|y|al|ese|ing|ings|ed)$/;

// Devuelve -1 si cumple menos de esa parte de las palabras; si no, más cuanto más cumple, y el título vale doble.
export function puntos(titulo, resto, palabras, parte = 0.6) {
  const partes = (t) => normalizar(String(t).replace(/\b(cc|pd)[- ][\w. -]*/gi, ' ')).split(' ');
  const [enTitulo, enResto] = [partes(titulo), partes(resto)];
  const raices = palabras.map((p) => (p.length > 3 ? p.replace(/s$/, '') : p));
  const notas = raices.map((p) => {
    const esta = (lista) => lista.some((t) => t === p || (t.startsWith(p) && FINALES.test(t.slice(p.length))));
    return esta(enTitulo) ? 2 : esta(enResto) ? 1 : 0;
  });
  return notas.filter(Boolean).length >= Math.ceil(raices.length * parte) ? notas.reduce((a, b) => a + b, 0) : -1;
}
export const encaja = (texto, palabras) => puntos(texto, '', palabras) >= 0;

// El tamaño que pide cada formato; minimo, sobre el lado largo.
// suelo: el lado mínimo de cada formato.
export function cabe(ancho, alto, formato, minimo = 0, suelo = true) {
  const r = ancho / alto;
  if (r < 0.4 || r > 2.8) return false; // rollos y panorámicas: de fondo solo se vería una tira
  const forma = formato === 'movil' ? (!suelo || alto >= 1600) && r <= 0.8
    // El catálogo propio no tiene casi nada cuadrado: en tableta (4:3 o 3:4) una 3:2 solo pierde los bordes.
    : formato === 'tableta' ? (suelo ? ancho >= 1900 && r >= 0.8 && r <= 1.3 : r >= 0.6 && r <= 1.6)
      : (!suelo || ancho >= 1920) && r >= 1.2;
  return forma && Math.max(ancho, alto) >= minimo;
}
const EXTENSIONES = new Set(['jpg', 'png', 'webp', 'avif']);

// Ante la duda, fuera: solo licencias que dejan enseñar y usar con fines comerciales.
const LIBRE = /^(cc0|cc[ -]by([ -]sa)?($| |[ -]\d)|cc[ -]sa|public domain|pd\b|no restrictions|attribution|gfdl|fal$|copyrighted free use)/i;

// En los grabados, «manga», «costume», «toy» o «poster» son parte de la obra: solo se descarta lo moderno y los desnudos.
const UKIYOE_NO_SIRVE = /\b(fan ?art|cosplay|video ?game|mascot|nude|nudity|bathers?|bathing|shunga|abuna|erotic\w*|graffiti|manhole|gasometer|unrestored|album|books?|yakusha (awase|sangai\w*)|museum exhibitions?|exhibitions? (in|at))\b/;

export function deCommons(pagina, formato, palabras = [], minimo = 0, parte, ukiyo = false) {
  const info = pagina.imageinfo?.[0];
  const original = soloHttps(info?.url);
  const mini = soloHttps(info?.thumburl);
  // filetype:bitmap incluye TIFF, que el navegador no enseña.
  if (!original || !mini || !/\.(jpe?g|png|webp)$/i.test(original.split('?')[0])) return null;
  if (!cabe(info.width, info.height, formato, minimo)) return null;
  const meta = (clave) => String(info.extmetadata?.[clave]?.value ?? '');
  const titulo = String(pagina.title).replace(/^File:/, '').replace(/\.\w+$/, '').replace(/_/g, ' ');
  if (terminoProhibido(titulo) || terminoProhibido(meta('Categories'))) return null;
  const autor = aTexto(meta('Artist'));
  const licencia = aTexto(meta('LicenseShortName'));
  if (!autor || /^(unknown|unidentified|anonymous)/i.test(autor) || !LIBRE.test(licencia) || /\b(nc|nd)\b|fair use|non-?free/i.test(licencia)) return null;
  const todo = `${titulo} | ${meta('Categories')}`;
  if (ukiyo ? UKIYOE_NO_SIRVE.test(normalizar(todo)) || conDueno(todo) : esDeOtro(todo) || FOTO_NO_SIRVE.test(todo)) return null;
  // Un grabado antiguo es de dominio público: con otra licencia suele ser una foto moderna de él.
  if (ukiyo && !/^(cc0|public domain|pd\b|no restrictions)/i.test(licencia)) return null;
  const nota = puntos(titulo, meta('Categories'), palabras, parte);
  if (nota < 0) return null;
  return {
    id: `c${pagina.pageid}`,
    fuente: 'Wikimedia Commons',
    titulo: recortar(titulo),
    autor: recortar(autor),
    licencia,
    licenciaUrl: soloHttps(meta('LicenseUrl')),
    pagina: soloHttps(info.descriptionurl),
    original,
    mini,
    muestra: mini.replace('/960px-', '/120px-'),
    puntos: nota,
    media: info.width > 1920 ? mini.replace('/960px-', '/1920px-') : original,
    ancho: info.width,
    alto: info.height,
  };
}

function miniOpenverse(original, miniatura) {
  if (new URL(original).hostname !== 'upload.wikimedia.org') return soloHttps(miniatura) || original;
  let nombre = original.split('?')[0].split('/').pop();
  try { nombre = decodeURIComponent(nombre); } catch { /* nombre mal codificado: se usa tal cual */ }
  return `https://commons.wikimedia.org/w/index.php?title=Special:FilePath/${encodeURIComponent(nombre)}&width=960`;
}

export function deOpenverse(r, formato, palabras = [], minimo = 0, parte) {
  const original = soloHttps(r.url);
  if (!original || r.mature) return null;
  if (!cabe(r.width, r.height, formato, minimo)) return null;
  if (terminoProhibido(r.title) || terminoProhibido((r.tags ?? []).map((t) => t.name).join(' '))) return null;
  if (!['cc0', 'pdm', 'by', 'by-sa'].includes(String(r.license).toLowerCase())) return null;
  if (esDeOtro(`${r.title} | ${(r.tags ?? []).map((t) => t.name).join(' | ')}`)) return null;
  const nota = puntos(r.title, (r.tags ?? []).map((t) => t.name).join(' '), palabras, parte);
  if (nota < 0) return null;
  const licencia = String(r.license ?? '').toLowerCase();
  const version = r.license_version ?? '';
  const mini = miniOpenverse(original, r.thumbnail);
  return {
    id: `o${r.id}`,
    fuente: 'Openverse',
    titulo: recortar(aTexto(r.title) || 'Sin título'),
    autor: recortar(aTexto(r.creator) || 'Autor desconocido'),
    licencia: licencia === 'pdm' ? 'Dominio público'
      : `${licencia === 'cc0' ? 'CC0' : `CC ${licencia.toUpperCase()}`} ${version}`.trim(),
    licenciaUrl: soloHttps(r.license_url),
    pagina: soloHttps(r.foreign_landing_url),
    original,
    mini,
    muestra: mini,
    puntos: nota,
    media: original,
    ancho: r.width,
    alto: r.height,
  };
}

// Fotos de la NASA con gente, actos o gráficos: no son un fondo.
const NASA_NO_SIRVE = /\b(portraits?|crew|employees?|awards?|ceremony|visit(s|ing)?|press|briefing|meeting|pose[sd]?|speak(s|ing)?|administrator|training|tour|diagrams?|charts?|graphs?|logos?|patch|posters?|infographics?|clean ?room|hangar|facility|assembl\w+|install\w+|test(s|ing|ed)?|hardware|technicians?|engineers?|students?)\b/i;

// Derechos o marcas de terceros.
const AJENO = /copyright|©|\b(getty|reuters|shutterstock|associated press|afp|spacex|boeing|lockheed|blue origin)\b/i;

export function deNasa(item, formato, palabras = [], minimo = 0) {
  const d = item?.data?.[0];
  const enlaces = item?.links ?? [];
  const canonico = enlaces.find((l) => l.rel === 'canonical');
  const original = soloHttps(canonico?.href);
  if (!d?.nasa_id || !original || !/\.(jpe?g|png)$/i.test(original.split('?')[0])) return null;
  if (!cabe(canonico.width, canonico.height, formato, minimo)) return null;
  const titulo = aTexto(d.title);
  const claves = [d.keywords ?? []].flat().join(' ');
  if (NASA_NO_SIRVE.test(`${titulo} ${d.description}`) || terminoProhibido(`${titulo} ${d.description} ${claves}`)) return null;
  const todo = `${titulo} ${d.description} ${d.secondary_creator} ${d.photographer}`;
  if (AJENO.test(todo) || conDueno(todo)) return null;
  const nota = puntos(titulo, claves, palabras);
  if (nota < 0) return null;
  const tamano = (nombre) => soloHttps(enlaces.find((l) => String(l.href).includes(`~${nombre}.`))?.href);
  const mini = tamano('medium') || tamano('small') || tamano('thumb') || original;
  return {
    id: `n${d.nasa_id}`,
    fuente: 'NASA',
    titulo: recortar(titulo || 'Sin título'),
    autor: recortar(aTexto(d.secondary_creator || d.photographer) || 'NASA'),
    licencia: 'Uso libre según las normas de la NASA',
    licenciaUrl: 'https://www.nasa.gov/nasa-brand-center/images-and-media/',
    pagina: `https://images.nasa.gov/details/${encodeURIComponent(d.nasa_id)}`,
    original,
    mini,
    muestra: tamano('thumb') || mini,
    puntos: nota,
    media: tamano('large') || original,
    ancho: canonico.width,
    alto: canonico.height,
  };
}

// Los cuadros tienen desnudos y escenas duras que el filtro general no nombra.
const CUADRO_NO_SIRVE = /nude|venus|bather|bathing|nymph|adam and eve|leda|danae|cupid|crucif|martyr|dead|death|diana|susanna|bacch|satyr|odalisque|lamentation|battle|execution|slave/i;

export function deCleveland(obra, formato, palabras = [], minimo = 0) {
  const { web, print } = obra.images ?? {};
  const original = soloHttps(print?.url);
  const [ancho, alto] = [Number(print?.width), Number(print?.height)];
  if (!original || !/\.jpe?g$/i.test(original.split('?')[0]) || !cabe(ancho, alto, formato, minimo)) return null;
  const titulo = aTexto(obra.title);
  const texto = aTexto(`${titulo} ${obra.description ?? ''} ${obra.tombstone ?? ''}`);
  if (terminoProhibido(texto) || CUADRO_NO_SIRVE.test(texto)) return null;
  const autores = (obra.creators ?? []).map((x) => aTexto(x.description));
  if (AJENO.test(`${texto} ${autores.join(' ')}`) || conDueno(texto)) return null;
  const nota = puntos(titulo, aTexto(`${autores.join(' ')} ${obra.description ?? ''} ${obra.technique ?? ''}`), palabras);
  if (nota < 0) return null;
  const mini = soloHttps(web?.url) || original;
  return {
    id: `m${obra.id}`,
    fuente: 'Museo de Arte de Cleveland',
    titulo: recortar(titulo || 'Sin título'),
    autor: recortar(autores[0]?.split(' (')[0] || 'Autor desconocido'),
    licencia: 'CC0',
    licenciaUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    pagina: soloHttps(obra.url),
    original,
    mini,
    muestra: mini,
    puntos: nota,
    media: original,
    ancho,
    alto,
  };
}

// ---------- Color ----------

export const COLORES = [
  ['rojo', 'Rojo', '#d7263d'], ['naranja', 'Naranja', '#f07c1f'], ['amarillo', 'Amarillo', '#f2d024'],
  ['verde', 'Verde', '#2f9e44'], ['turquesa', 'Turquesa', '#17b8b0'], ['azul', 'Azul', '#2563eb'],
  ['morado', 'Morado', '#7c3aed'], ['rosa', 'Rosa', '#ec6ab0'], ['blanco', 'Blanco', '#f5f5f5'], ['negro', 'Negro', '#101010'],
];

// Nombre del color de un píxel (HSV); null si es gris.
function colorDe(r, g, b) {
  const max = Math.max(r, g, b);
  const croma = max - Math.min(r, g, b);
  if (max < 50) return 'negro';
  if (croma < 25 || croma / max < 0.2) return max > 190 ? 'blanco' : max < 75 ? 'negro' : null;
  const tono = (60 * (max === r ? (g - b) / croma : max === g ? (b - r) / croma + 2 : (r - g) / croma + 4) + 360) % 360;
  if (tono < 15 || tono >= 345) return max > 200 && croma / max < 0.55 ? 'rosa' : 'rojo';
  return tono < 45 ? 'naranja' : tono < 70 ? 'amarillo' : tono < 165 ? 'verde' : tono < 195 ? 'turquesa'
    : tono < 255 ? 'azul' : tono < 290 ? 'morado' : 'rosa';
}

// Fracción de píxeles de cada color, a partir de los bytes RGBA de una miniatura.
export function coloresDe(rgba) {
  const partes = Object.fromEntries(COLORES.map(([id]) => [id, 0]));
  for (let i = 0; i < rgba.length; i += 4) {
    const color = colorDe(rgba[i], rgba[i + 1], rgba[i + 2]);
    if (color) partes[color] += 4 / rgba.length;
  }
  return partes;
}

// ---------- Reserva ----------

// Fotos de Commons ya elegidas, con autor y licencia, para cuando Commons está saturado o tiene muy pocas.
const ARCHIVO = 'https://upload.wikimedia.org/wikipedia/commons/';
const MINIATURAS = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/';

export async function deReserva({ nombre, palabras, parte, formato, minimo = 0, deJapon = false }) {
  const { FOTOS, LICENCIAS } = await import('./reserva.js?v=3');
  const temas = new Map(CATEGORIAS.map((x) => [x.nombre, x]));
  const elegir = (vale) => FOTOS.flatMap(([id, ruta, ancho, alto, titulo, autor, licencia, suyos]) => {
    if (!vale(ancho, alto)) return [];
    const delTema = suyos.includes(nombre);
    if (!delTema && nombre) return [];
    const deLaFoto = suyos.map((n) => temas.get(n)).filter((x) => (x.ukiyo !== undefined) === deJapon);
    // Un tema con alternativas («piano OR guitar») no dice cuál sale en la foto: ahí solo cuenta el título.
    const seguras = deLaFoto.map((x) => x.ukiyo ?? x.foto).filter((t) => !t.includes(' OR ')).join(' ');
    const nota = delTema ? 1 : deLaFoto.length ? puntos(titulo, seguras, palabras, parte) : -1;
    if (nota < 0) return [];
    const archivo = ruta.split('/').pop();
    const tamano = (px) => (ancho > px ? `${MINIATURAS}${ruta}/${px}px-${archivo}` : ARCHIVO + ruta);
    return [{
      id: `c${id}`,
      fuente: 'Wikimedia Commons',
      titulo,
      autor,
      licencia,
      licenciaUrl: LICENCIAS[licencia],
      pagina: `https://commons.wikimedia.org/wiki/File:${archivo}`,
      original: ARCHIVO + ruta,
      mini: tamano(960),
      muestra: tamano(120),
      puntos: nota,
      media: tamano(1920),
      ancho,
      alto,
    }];
  });
  const fondos = elegir((ancho, alto) => cabe(ancho, alto, formato, minimo));
  if (!nombre || formato === 'ordenador' || fondos.length >= 12) return fondos;
  // Pocas verticales: se completa con anchas del tema, con altura de sobra para que el móvil o la tableta las recorte.
  const anchas = elegir((ancho, alto) => alto >= 2400 && !cabe(ancho, alto, formato, minimo) && cabe(ancho, alto, 'ordenador', minimo));
  return [...fondos, ...anchas.slice(0, 12 - fondos.length).map((f) => ({ ...f, puntos: 0 }))];
}

// ---------- Búsqueda ----------

// Tras un fallo no se vuelve a llamar a Commons en este rato, aunque se cambie de tema.
const PAUSA = 30000;
let pausaHasta = 0;

const ESPACIO = new Set(`space galaxy nebula planet moon star starry mars jupiter saturn earth astronaut rocket telescope
eclipse comet hubble spaceship cosmos universe milky aurora supernova satellite`.split(/\s+/));
const ARTE = new Set(`painting paintings art artwork impressionism impressionist baroque renaissance ukiyo monet gogh renoir
turner hokusai hiroshige rembrandt cezanne degas gauguin watercolor`.split(/\s+/));
const GENERICAS = new Set(['painting', 'paintings', 'art', 'artwork']);
const JAPONESAS = new Set('ukiyo samurai geisha kimono hokusai hiroshige grabado engraving woodblock'.split(' '));
// Ya las dice la propia fuente japonesa: no se repiten en la consulta.
const DE_SOBRA = /^(japan|japanese|ukiyo|grabado|engraving|woodblock)$/;
const TRAMOS = {
  ordenador: ['filew:>1919'],
  movil: ['filew:<3200 fileh:>3200', 'filew:3200,4800 fileh:>4900', 'filew:<2300 fileh:2400,3200'],
  tableta: ['filew:>1900 fileh:>1900'],
};

// Pide páginas hasta juntar 12; si falla una después de la primera, se queda con lo que hay.
async function juntar(queda, pedir) {
  const fondos = [];
  for (let i = 0; i < 5 && queda() && fondos.length < 12; i++) {
    try {
      fondos.push(...await pedir());
    } catch (error) {
      if (fondos.length) break;
      throw error;
    }
  }
  return fondos;
}

// estricta: lo que ha escrito el usuario; cada foto tiene que ir de eso. Las categorías ya vienen afinadas.
export function crearBusqueda({
  foto: fotoBase = '', fotoMovil, estricta = false, anime, buscar, tipo = 'ambos',
  formato = 'ordenador', minimo = 0, nasa, museo, ukiyo, nombre,
}, signal) {
  const movil = formato === 'movil';
  const foto = (movil && fotoMovil) || fotoBase;
  const catalogo = tipo !== 'foto' && (anime || buscar)
    ? delCatalogo({ temas: anime, palabras: buscar, formato, minimo }) : [];
  // En las categorías basta una palabra («porsche OR ferrari»), pero tiene que estar: Commons también mira las descripciones.
  const palabras = normalizar(foto.replaceAll(' OR ', ' ')).split(' ').filter(Boolean);
  const parte = estricta ? 0.6 : 0.01;
  const deJapon = ukiyo !== undefined || (estricta && tipo !== 'anime' && palabras.some((p) => JAPONESAS.has(p)));
  const resto = palabras.filter((p) => !GENERICAS.has(p) && !DE_SOBRA.test(p)).join(' ');
  // En lo japonés, Commons busca entre los grabados y Openverse (fotos) no pinta nada.
  const enCommons = deJapon ? ukiyo ?? resto : foto;
  const conFoto = deJapon || (tipo !== 'anime' && foto.trim() !== '');
  const qNasa = tipo === 'anime' || deJapon ? '' : nasa || (palabras.some((p) => ESPACIO.has(p)) ? foto : '');
  const qMuseo = deJapon ? museo || resto || 'landscape' : tipo === 'anime' ? '' : museo
    || (palabras.some((p) => ARTE.has(p)) ? palabras.filter((p) => !GENERICAS.has(p)).join(' ') || 'landscape' : '');
  const vistos = new Set();
  let olas = 0;
  let tramoC = 0;
  let offsetC = 0;
  let paginaO = 1;
  let sinOpenverse = false;
  let conReserva = false;
  let finC = !conFoto;
  let finO = !conFoto || deJapon;

  const nuevos = (fondos) => fondos.filter((f) => {
    if (!f) return false;
    const original = f.original.split('?')[0];
    if (vistos.has(f.id) || vistos.has(original)) return false;
    vistos.add(f.id).add(original);
    // Commons tiene decenas de copias de la Gran Ola: bastan dos.
    if (deJapon && /great wave|wave off|kanagawa|tsunami/i.test(f.titulo) && ++olas > 2) return false;
    return true;
  });

  async function commons() {
    if (Date.now() < pausaHasta) throw new Error('Commons está en pausa.');
    try {
      return await pedirCommons();
    } catch (error) {
      if (!signal?.aborted) pausaHasta = Date.now() + PAUSA;
      throw error;
    }
  }

  async function pedirCommons() {
    let tamano = TRAMOS[formato][tramoC];
    if (formato === 'ordenador' && minimo > 1920) tamano = `filew:>${minimo - 1}`;
    const direccion = url(COMMONS, {
      action: 'query', format: 'json', formatversion: 2, origin: '*', generator: 'search', gsrnamespace: 6,
      gsrlimit: 50, gsroffset: offsetC, gsrsearch: `${deJapon ? UKIYOE : CALIDAD} ${tamano} ${enCommons}`, prop: 'imageinfo',
      iiprop: 'url|size|extmetadata', iiurlwidth: 960,
      iiextmetadatafilter: 'Artist|LicenseShortName|LicenseUrl|Categories',
    });
    let datos = await pedirJson(direccion, signal);
    if (datos.error?.code === 'cirrussearch-too-busy-error') {
      await esperar(1500, signal);
      datos = await pedirJson(direccion, signal);
    }
    if (datos.error) throw new Error(datos.error.code);
    const paginas = [...(datos.query?.pages ?? [])].sort((a, b) => a.index - b.index);
    if (datos.continue?.gsroffset) offsetC = datos.continue.gsroffset;
    else {
      offsetC = 0;
      finC = ++tramoC >= TRAMOS[formato].length;
    }
    // En los grabados ya filtra la búsqueda: el título no tiene por qué repetir las palabras.
    return nuevos(paginas.map((p) => deCommons(p, formato, deJapon ? [] : palabras, minimo, parte, deJapon)));
  }

  async function openverse() {
    try {
      const datos = await pedirJson(url(OPENVERSE, {
        q: foto.replaceAll(' OR ', '|'), page_size: 20, page: paginaO, mature: 'false', size: 'large',
        aspect_ratio: movil ? 'tall' : formato === 'tableta' ? 'square' : 'wide',
        license: 'cc0,pdm,by,by-sa',
      }), signal);
      finO = paginaO >= 12 || paginaO >= (datos.page_count ?? 12) || !datos.results.length;
      paginaO++;
      return nuevos(datos.results.map((r) => deOpenverse(r, formato, palabras, minimo, parte)));
    } catch (error) {
      if (error.status !== 429) throw error;
      finO = sinOpenverse = true; // límite de Openverse: se sigue sin él
      return [];
    }
  }

  // Fuente de una sola lista por páginas (desde 0): leer devuelve [fondos, ¿quedan más?].
  const paginada = (consulta, leer) => {
    let n = 0;
    const fuente = {
      fin: !consulta,
      pedir: () => juntar(() => !fuente.fin, async () => {
        const [fondos, quedan] = await leer(n, normalizar(consulta).split(' '));
        n++;
        fuente.fin = !quedan;
        return nuevos(fondos);
      }),
    };
    return fuente;
  };

  const laNasa = paginada(qNasa, async (n, suyas) => {
    const { collection } = await pedirJson(url(NASA, { q: qNasa, media_type: 'image', page_size: 100, page: n + 1 }), signal);
    const total = Math.min(collection.metadata.total_hits, 10000);
    return [collection.items.map((i) => deNasa(i, formato, suyas, minimo)), (n + 1) * 100 < total];
  });

  const museoC = paginada(qMuseo, async (n, suyas) => {
    // Del departamento japonés, solo estampas y pinturas (nada de cerámicas ni telas).
    const { info, data } = await pedirJson(url(CLEVELAND, {
      cc0: 1, has_image: 1, ...(deJapon ? { department: 'Japanese Art' } : { type: 'Painting' }), q: qMuseo, limit: 100, skip: n * 100,
      fields: 'id,title,url,creators,images,description,tombstone,type,technique',
    }), signal);
    const obras = deJapon ? data.filter((o) => o.type === 'Print' || o.type === 'Painting') : data;
    return [obras.map((o) => deCleveland(o, formato, deJapon ? [] : suyas, minimo)), data.length > 0 && (n + 1) * 100 < info.total];
  });

  async function siguiente() {
    signal?.throwIfAborted();
    const avisos = [];
    let bien = 0;
    let mal = 0;
    const intentar = async (nombre, fuente) => {
      try {
        const fondos = await fuente();
        bien++;
        return fondos;
      } catch {
        mal++;
        avisos.push(`${nombre} no responde ahora.`);
        return [];
      }
    };
    const fotos = async () => {
      const deC = finC ? [] : await intentar('Wikimedia Commons', () => juntar(() => !finC, commons));
      if (deC.length < 12 && !conReserva && !signal?.aborted) {
        const guardadas = nuevos(await deReserva({ nombre, palabras: deJapon ? resto.split(' ').filter(Boolean) : palabras, parte, formato, minimo, deJapon }).catch(() => []));
        conReserva = true;
        if (guardadas.length) {
          bien++;
          const i = avisos.indexOf('Wikimedia Commons no responde ahora.');
          if (i >= 0) avisos[i] = 'Wikimedia Commons está saturado. Te enseño fotos ya elegidas; en un rato habrá más.';
          deC.push(...guardadas);
        }
      }
      // Openverse solo rellena: sin cuenta deja 10 búsquedas al día.
      const deO = !finO && deC.length < 12 ? await intentar('Openverse', openverse) : [];
      return [...deC, ...deO];
    };
    const delSitio = catalogo.splice(0, 24);
    if (delSitio.length) bien++;
    const listas = await Promise.all([
      delSitio,
      finC && finO ? [] : fotos(),
      laNasa.fin ? [] : intentar('La NASA', laNasa.pedir),
      museoC.fin ? [] : intentar('El museo de Cleveland', museoC.pedir),
    ]);
    signal?.throwIfAborted();
    if (mal && !bien) throw new Error('Ninguna fuente responde.');
    if (sinOpenverse && listas.every((l) => !l.length)) avisos.push('Openverse ha llegado a su límite gratuito por ahora; más tarde puede haber más fotos.');
    // Lo que más cumple va primero; a igualdad manda el orden de la fuente.
    for (const lista of listas) lista.sort((a, b) => (b.puntos ?? 0) - (a.puntos ?? 0));
    const fondos = [];
    for (let i = 0; i < Math.max(...listas.map((l) => l.length)); i++) {
      for (const lista of listas) if (lista[i]) fondos.push(lista[i]);
    }
    return { fondos, fin: !catalogo.length && finC && finO && laNasa.fin && museoC.fin, avisos };
  }

  return { siguiente };
}

// ---------- Totales ----------

// Cada total: [cifra, leída]. Si no se puede leer, la contada el 28-12-2026.
export async function totales(signal) {
  const leer = async (direccion, sacar, comprobada) => {
    try {
      const n = sacar(await pedirJson(direccion, signal));
      if (n > 0) return [n, true];
    } catch { /* se usa la cifra comprobada */ }
    return [comprobada, false];
  };
  const [commons, nasa, cuadros, grabados] = await Promise.all([
    leer(url(COMMONS, {
      action: 'query', format: 'json', origin: '*', list: 'search', srnamespace: 6, srlimit: 1, srsearch: CALIDAD,
    }), (d) => d.query.searchinfo.totalhits, 457085),
    leer(url(NASA, { media_type: 'image', page_size: 1 }), (d) => d.collection.metadata.total_hits, 232672),
    leer(url(CLEVELAND, { cc0: 1, has_image: 1, type: 'Painting', limit: 1 }), (d) => d.info.total, 3964),
    leer(url(CLEVELAND, { cc0: 1, has_image: 1, type: 'Print', department: 'Japanese Art', limit: 1 }), (d) => d.info.total, 606),
  ]);
  const cleveland = [cuadros[0] + grabados[0], cuadros[1] && grabados[1]];
  return { commons, nasa, cleveland, anime: [ANIME.length, true] };
}

// La suma, redondeada hacia abajo a decenas de millar.
export const cifraPortada = (porFuente) => new Intl.NumberFormat('es-ES')
  .format(Math.floor(Object.values(porFuente).reduce((suma, [n]) => suma + n, 0) / 1e4) * 1e4);
