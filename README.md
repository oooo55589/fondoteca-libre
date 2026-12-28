# Fondoteca Libre

Fondos de pantalla para ordenador, móvil y tableta, solo con licencia que permite mostrarlos y usarlos con fines comerciales. Cada imagen lleva a la vista su autor, su licencia y el enlace al origen. Es una página estática: sin servidor, sin claves y sin nada que compilar.

## Fuentes y licencias

- Catálogo de estilo anime (en `anime/`, revisado a mano):
  - [niji-v5](https://huggingface.co/datasets/p1atdev/niji-v5): CC0, hechas con IA.
  - [David Revoy, Pepper&Carrot](https://www.peppercarrot.com): CC BY 4.0 y alguna CC BY-SA 4.0. Son copias reducidas. Su autor avisa «AI derivation prohibited».
- [Wikimedia Commons](https://commons.wikimedia.org/): fotos de calidad, valiosas y destacadas, cada una con su licencia. En los temas japoneses, grabados ukiyo-e. Si su buscador está saturado, la web enseña fotos ya elegidas de `reserva.js` y no lo vuelve a llamar en 30 segundos.
- [Museo de Arte de Cleveland](https://www.clevelandart.org/open-access): cuadros y grabados japoneses CC0.
- [NASA](https://images.nasa.gov/): según sus normas de uso; no implica su respaldo.
- [Openverse](https://openverse.org/): solo CC0, dominio público, BY y BY-SA. Hecha con Openverse, que no respalda ni certifica esta web.

Búsqueda con diccionario propio, [Wikipedia en español](https://es.wikipedia.org/) y corrección de erratas. La IA es [Pollinations](https://pollinations.ai/), gratuita y sin clave.

## Qué se excluye

Licencias NC, ND o no libres, imágenes sin licencia o (en Commons) sin autor, series, videojuegos y personajes con dueño, fan art, cosplay y muñecos, contenido sexual o violento y lo que lleva derechos de terceros. Una licencia libre no cubre marcas ni derechos de imagen.

## Probar

`node prueba.mjs` (sin red).

Al cambiar el código, sube el `?v=` de `index.html` y de los `import` para que no se mezclen versiones en caché.
