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
  }

  caja.addEventListener('click', function (evento) {
    var boton = evento.target.closest('[data-idioma]');
    if (!boton || typeof window.doGTranslate !== 'function') {
      return;
    }
    var idioma = boton.dataset.idioma;
    window.doGTranslate(original + '|' + idioma);
    pintar(idioma);
    // El botón pulsado se oculta: el foco del teclado pasa al principal.
    caja.querySelector('.esn-idiomas__boton--principal').focus({ preventScroll: true });
  });

  pintar(idiomaActual());
})();
