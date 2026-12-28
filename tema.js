// En el <head>, antes de pintar, para que no haya destello al cargar.
{
  const leer = (clave) => {
    try { return localStorage.getItem(clave); } catch { return null; }
  };
  const { dataset } = document.documentElement;
  // Lo elegido con el botón; si no, claro salvo que el sistema pida oscuro.
  const tema = leer('libre-tema');
  if (tema ? tema === 'claro' : !matchMedia('(prefers-color-scheme: dark)').matches) dataset.tema = 'claro';
  // Manda lo elegido en la web; si no hay elección, el ajuste del sistema.
  const quieto = leer('libre-quieto');
  if (quieto ? quieto === 'si' : matchMedia('(prefers-reduced-motion: reduce)').matches) dataset.quieto = '';
}
