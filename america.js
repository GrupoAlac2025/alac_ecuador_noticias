const URI = "https://apinoticiaecuador.grupoalac.com/api/america";
/*
 * Qué noticia mostrar se indica en la URL:
 *   index.html?n=1  -> 1ª noticia de la API
 *   index.html?n=2  -> 2ª noticia
 *   ...
 * Sin ?n= (o con un valor no válido) muestra la 1ª.
 */
const n = parseInt(new URLSearchParams(location.search).get('n'), 10);
const NOTICIA = n >= 1 ? n - 1 : 0; // posición en el arreglo de la API (empieza en 0)

var content = document.getElementById('contenido');
var content2 = document.getElementById('contenido2');
var content3 = document.getElementById('contenido3');

async function init() {
  await getUser();
  setTimeout(() => {
    content.style.display = "block";
    content2.style.display = "none";
    content3.style.display = "none";
  }, 0);
  setTimeout(() => {
    content.style.display = "none";
    content2.style.display = "block";
    content3.style.display = "none";
    ajustarTitulo();
  }, 3000);
  setTimeout(() => {
    content.style.display = "none";
    content3.style.display = "block";
    content2.style.display = "none";
  }, 7500);
}

/*
 * Busca el tamaño de letra más grande con el que el titular cabe completo
 * dentro de #millones (el recuadro blanco). Tope: 1/3 del alto de la caja,
 * para que un titular corto no quede gigante.
 */
function ajustarTitulo() {
  // Medir solo con la fuente COCOGOOSE ya cargada (es más ancha que la de respaldo)
  if (document.fonts && document.fonts.load) {
    document.fonts.load("40px COCOGOOSE").then(medirTitulo, medirTitulo);
  } else {
    medirTitulo();
  }
}

function medirTitulo() {
  const caja = document.getElementById('millones');
  if (!caja || caja.clientHeight === 0) return; // no visible todavía

  const maximo = Math.min(caja.clientHeight / 3, caja.clientWidth / 6);
  let min = 8, max = maximo;
  while (max - min > 0.5) {
    const medio = (min + max) / 2;
    caja.style.fontSize = medio + 'px';
    const cabe = caja.scrollHeight <= caja.clientHeight && caja.scrollWidth <= caja.clientWidth;
    if (cabe) min = medio; else max = medio;
  }
  caja.style.fontSize = Math.floor(min) + 'px';
}

window.addEventListener('resize', ajustarTitulo);

init();
async function getUser(){

  const resp = await axios.get(URI);
  const xmlData = resp.data.data;
  if (xmlData && xmlData[NOTICIA]) {
    document.getElementById('title1').innerHTML = xmlData[NOTICIA].title;
    ajustarTitulo();
  }
}
