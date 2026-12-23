/**
 * Selector de idioma de la cabecera.
 *
 * Traduce con GTranslate (Google), que recuerda el idioma elegido en la cookie
 * «googtrans» («/es/en»). Aquí solo se decide qué botones se ven: todos menos
 * el del idioma en el que ya está la página.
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

  function elegir(evento) {
    var boton = evento.target.closest('[data-idioma]');
    if (!boton || typeof window.doGTranslate !== 'function') {
      return false;
    }
    window.doGTranslate(original + '|' + boton.dataset.idioma);
    pintar(boton.dataset.idioma);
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

  pintar(idiomaActual());
})();
