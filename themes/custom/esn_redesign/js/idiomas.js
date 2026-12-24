/**
 * Selector de idioma de la cabecera.
 *
 * Traduce con GTranslate (Google), que recuerda el idioma elegido en la cookie
 * «googtrans» («/es/en»). Aquí solo se decide qué botones se ven: todos menos
 * el del idioma en el que ya está la página.
 *
 * El traductor de Google se descarga solo si la web está traducida o al ir a
 * elegir un idioma: antes frenaba todas las páginas, también en español.
 */
(function () {
  'use strict';

  var caja = document.querySelector('.esn-idiomas');
  if (!caja) {
    return;
  }
  var original = caja.getAttribute('data-original');
  var botones = Array.prototype.slice.call(caja.querySelectorAll('[data-idioma]'));

  // En móvil la cabecera solo tiene sitio para el botón principal: los demás
  // idiomas se repiten al final del menú desplegable.
  var lista = document.querySelector('#esn-menu-movil');
  var copias = [];
  if (lista) {
    var grupo = document.createElement('div');
    grupo.className = 'esn-menu-idiomas notranslate';
    grupo.setAttribute('translate', 'no');
    grupo.setAttribute('role', 'group');
    grupo.setAttribute('aria-label', caja.getAttribute('aria-label'));
    copias = botones.map(function (boton) {
      var copia = document.createElement('button');
      copia.type = 'button';
      copia.className = 'esn-menu-idiomas__boton';
      copia.dataset.idioma = boton.dataset.idioma;
      copia.lang = boton.lang;
      copia.textContent = boton.getAttribute('aria-label');
      grupo.appendChild(copia);
      return copia;
    });
    lista.appendChild(grupo);
  }

  function idiomaActual() {
    var galleta = document.cookie.match(/(?:^|; )googtrans=([^;]*)/);
    var codigo = galleta ? decodeURIComponent(galleta[1]).split('/').pop() : '';
    return botones.some(function (b) { return b.dataset.idioma === codigo; }) ? codigo : original;
  }

  function pintar(actual) {
    // El botón con el nombre entero: inglés o, si ya está traducida, volver
    // al idioma original.
    var principal = actual === original ? 'en' : original;
    caja.setAttribute('data-actual', actual);
    botones.forEach(function (boton) {
      boton.hidden = boton.dataset.idioma === actual;
      boton.classList.toggle('esn-idiomas__boton--principal', boton.dataset.idioma === principal);
    });
    copias.forEach(function (copia) {
      copia.hidden = copia.dataset.idioma === actual || copia.dataset.idioma === principal;
    });
  }

  var GOOGLE = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit2';
  var ESPERA = 15000;
  var guion = null;
  var pedido = null; // idioma elegido que aún no se ha podido poner
  var espera = null;
  var cambio = null;

  function cargarTraductor() {
    if (guion) {
      return;
    }
    guion = document.createElement('script');
    guion.async = true;
    guion.src = GOOGLE;
    guion.addEventListener('error', desistir);
    document.head.appendChild(guion);
  }

  // Google no responde: los botones vuelven a como estaban y se puede
  // intentar otra vez.
  function desistir() {
    clearInterval(espera);
    espera = null;
    pedido = null;
    if (guion) {
      guion.remove();
      guion = null;
    }
    caja.removeAttribute('aria-busy');
    pintar(idiomaActual());
  }

  function traductorListo() {
    var lista = document.querySelector('#google_translate_element2 select.goog-te-combo');
    return lista && lista.options.length > 1;
  }

  // Google pone el idioma en <html lang>, y al volver al original quita su clase.
  function enIdioma(codigo) {
    var raiz = document.documentElement;
    return codigo === original ? !/translated-/.test(raiz.className) : raiz.lang.split('-')[0] === codigo;
  }

  // Google aún tarda un poco en cambiar los textos: el botón sigue «ocupado»
  // hasta que la página está en el idioma pedido.
  function traducir() {
    var destino = pedido;
    var limite = Date.now() + 3000;
    window.doGTranslate(original + '|' + destino);
    pedido = null;
    caja.setAttribute('aria-busy', 'true');
    clearInterval(cambio);
    cambio = setInterval(function () {
      if (pedido) {
        clearInterval(cambio); // se ha pulsado otro: lo quita el siguiente
      }
      else if (enIdioma(destino) || Date.now() > limite) {
        clearInterval(cambio);
        caja.removeAttribute('aria-busy');
      }
    }, 100);
  }

  function elegir(evento) {
    var boton = evento.target.closest('[data-idioma]');
    if (!boton || typeof window.doGTranslate !== 'function') {
      return false;
    }
    pedido = boton.dataset.idioma;
    pintar(pedido);
    if (traductorListo()) {
      traducir();
      return true;
    }
    caja.setAttribute('aria-busy', 'true');
    cargarTraductor();
    if (!espera) {
      var limite = Date.now() + ESPERA;
      espera = setInterval(function () {
        if (traductorListo()) {
          clearInterval(espera);
          espera = null;
          traducir();
        }
        else if (Date.now() > limite) {
          desistir();
        }
      }, 100);
    }
    return true;
  }

  if (lista) {
    lista.addEventListener('click', elegir);
  }
  caja.addEventListener('click', function (evento) {
    if (!elegir(evento)) {
      return;
    }
    // El botón pulsado se oculta: el foco del teclado pasa al principal.
    caja.querySelector('.esn-idiomas__boton--principal').focus({ preventScroll: true });
  });

  // Con el ratón encima o al llegar con el teclado se va descargando: al pulsar
  // ya está casi listo.
  [caja, lista].forEach(function (zona) {
    if (!zona) {
      return;
    }
    ['pointerover', 'focusin'].forEach(function (tipo) {
      zona.addEventListener(tipo, function (evento) {
        if (evento.target.closest('[data-idioma]')) {
          cargarTraductor();
        }
      }, { passive: true });
    });
  });

  pintar(idiomaActual());
  if (idiomaActual() !== original) {
    cargarTraductor();
  }
})();
