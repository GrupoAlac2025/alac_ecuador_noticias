const URI = "https://apinoticiaecuador.grupoalac.com/api/america";
/*
 * Qué noticia mostrar se indica en la URL:
 *   index.html?n=1  -> 1ª noticia de la API (fija)
 *   index.html?n=2  -> 2ª noticia (fija)
 *   ...
 * Sin ?n= (o con un valor no válido) rota automáticamente entre todas las noticias de la API.
 */
const n = parseInt(new URLSearchParams(location.search).get('n'), 10);
const NOTICIA_FIJA = !Number.isNaN(n) && n >= 1 ? n - 1 : null;

const TIEMPO_INTRO = 3000;
const TIEMPO_TITULO = 4500;
const TIEMPO_OUTRO = 3000;

var content = document.getElementById('contenido');
var content2 = document.getElementById('contenido2');
var content3 = document.getElementById('contenido3');

const STORAGE_KEY = 'noticia_indice';

let noticias = [];
let indiceActual = 0;

function leerIndiceGuardado() {
  try {
    const val = parseInt(localStorage.getItem(STORAGE_KEY), 10);
    return !Number.isNaN(val) && val >= 0 ? val : 0;
  } catch (_) {
    return 0;
  }
}

function guardarSiguienteIndice(siguiente) {
  try {
    localStorage.setItem(STORAGE_KEY, String(siguiente));
  } catch (_) {
    // Ignorar si localStorage no está disponible
  }
}

function mostrarPantalla(pantalla) {
  content.style.display = pantalla === 1 ? "block" : "none";
  content2.style.display = pantalla === 2 ? "block" : "none";
  content3.style.display = pantalla === 3 ? "block" : "none";
}

function reproducirCiclo(indice) {
  if (noticias[indice]) {
    document.getElementById('title1').innerHTML = noticias[indice].title;
  }

  if (NOTICIA_FIJA === null && noticias.length > 0) {
    guardarSiguienteIndice((indice + 1) % noticias.length);
  }

  mostrarPantalla(1);

  setTimeout(() => {
    mostrarPantalla(2);
    ajustarTitulo();
  }, TIEMPO_INTRO);

  setTimeout(() => {
    mostrarPantalla(3);
  }, TIEMPO_INTRO + TIEMPO_TITULO);

  if (NOTICIA_FIJA === null && noticias.length > 0) {
    setTimeout(async () => {
      indiceActual = (indice + 1) % noticias.length;
      if (indiceActual === 0) {
        await cargarNoticias();
      }
      reproducirCiclo(indiceActual);
    }, TIEMPO_INTRO + TIEMPO_TITULO + TIEMPO_OUTRO);
  }
}

async function init() {
  await cargarNoticias();
  let indiceInicial = 0;
  if (NOTICIA_FIJA !== null) {
    indiceInicial = NOTICIA_FIJA;
  } else if (noticias.length > 0) {
    indiceInicial = leerIndiceGuardado() % noticias.length;
  }
  reproducirCiclo(indiceInicial);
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

async function cargarNoticias() {
  try {
    const resp = await axios.get(URI);
    const data = resp.data && resp.data.data;
    if (Array.isArray(data) && data.length > 0) {
      noticias = data;
    }
  } catch (err) {
    console.error("Error al obtener noticias de la API:", err);
  }
}
