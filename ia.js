// IA de texto (Pollinations). Sin DOM.
import { TEMAS, conDueno, conPlazo, terminoProhibido } from './fuentes.js?v=2';

const sys=`You turn a wallpaper request (usually Spanish) into a search. Reply ONLY with one JSON object:
{"respuesta":"one short friendly sentence in Spanish saying what you will look for","foto":"2-4 ENGLISH keywords for a photo library","anime":["at most 2 themes from the list"],"tipo":"anime"|"foto"|"ambos","formato":"movil"|"ordenador"|"tableta"|null}
Always translate to English. "anime": only themes from this list, for the drawn catalogue: ${TEMAS.join(', ')}. Use [] if none fits. "tipo" is "anime" for anime, manga, drawings or fantasy characters, "foto" for real things, "ambos" if unclear. Never mention or search for series, videogames, brands of entertainment or characters that have an owner; suggest original ones instead. "formato" only if the user mentions phone/móvil, PC or tablet/tableta.
Example: "un samurái triste bajo la lluvia para el teléfono" -> {"respuesta":"Busco samuráis bajo la lluvia en vertical.","foto":"samurai rain","anime":["noche","japon"],"tipo":"ambos","formato":"movil"}
If the request is sexual or violent, use {"respuesta":"Aquí solo hay fondos aptos para todos. Prueba con otro tema.","foto":"","anime":[],"tipo":"ambos","formato":null}`;

// Primer objeto JSON del texto, aunque venga envuelto en frases o en ```.
export function extraerObjeto(texto) {
  const t = String(texto);
  for (let inicio = t.indexOf('{'); inicio >= 0; inicio = t.indexOf('{', inicio + 1)) {
    for (let fin = t.indexOf('}', inicio); fin >= 0; fin = t.indexOf('}', fin + 1)) {
      try {
        return JSON.parse(t.slice(inicio, fin + 1));
      } catch { /* todavía no está completo */ }
    }
  }
  throw new Error('La IA no ha devuelto una respuesta válida.');
}

export function validar(o) {
  if (!o || typeof o !== 'object') throw new Error('La IA no ha devuelto una respuesta válida.');
  const texto = (v, max) => {
    const t = typeof v === 'string' ? v.trim().slice(0, max) : '';
    return terminoProhibido(t) || conDueno(t) ? '' : t;
  };
  const anime = (Array.isArray(o.anime) ? o.anime : [])
    .map((e) => String(e).trim().toLowerCase())
    .filter((e) => TEMAS.includes(e))
    .slice(0, 2);
  return {
    respuesta: texto(o.respuesta, 200),
    // Solo letras y números, para que no cuele operadores de búsqueda.
    foto: texto(o.foto, 80).replace(/[^\p{L}\p{N} -]+/gu, ' ').trim(),
    anime,
    tipo: ['anime', 'foto', 'ambos'].includes(o.tipo) ? o.tipo : 'ambos',
    formato: ['movil', 'ordenador', 'tableta'].includes(o.formato) ? o.formato : null,
  };
}

const memoria = new Map();

// historial: [{ pregunta, respuesta }], con respuesta ya validada.
export async function preguntar(texto, historial = [], signal) {
  const pregunta = String(texto).trim().slice(0, 300);
  if (!historial.length && memoria.has(pregunta)) return memoria.get(pregunta);
  const messages = [
    { role: 'system', content: sys },
    ...historial.slice(-3).flatMap((h) => [
      { role: 'user', content: h.pregunta },
      { role: 'assistant', content: JSON.stringify(h.respuesta) },
    ]),
    { role: 'user', content: pregunta },
  ];
  const res = await fetch('https://text.pollinations.ai/openai', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: 'openai-fast', temperature: 0.3, messages }),
    signal: conPlazo(signal, 25000),
  });
  if (res.status === 402 || res.status === 429) {
    const segundos = /after (\d+)\s*s/i.exec(await res.text())?.[1];
    throw Object.assign(new Error('La IA está en espera.'), { espera: Number(segundos) || 45 });
  }
  if (!res.ok) throw new Error(`La IA ha fallado (${res.status}).`);
  const respuesta = validar(extraerObjeto((await res.json()).choices?.[0]?.message?.content));
  if (!historial.length) memoria.set(pregunta, respuesta);
  return respuesta;
}
