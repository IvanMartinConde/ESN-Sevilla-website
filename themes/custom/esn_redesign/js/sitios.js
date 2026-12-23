/**
 * @file
 * Fotos escondidas en los dibujos de la portada: un aro del puente de Triana,
 * la campana de la Giralda, la fuente de la Plaza de España y un abanico junto
 * a las flamencas abren una galería de ese sitio. La foto de «ESN Sevilla» abre
 * la de la Torre del Oro.
 *
 * Los dibujos son fondos de css/fondos.css, así que los botones se crean aquí y
 * ese archivo los coloca encima. Las fotos salen de images/sitios/galeria.json
 * y la galería es la de los viajes (js/viajes.js).
 */

(function () {
  'use strict';

  var BASE = 'themes/custom/esn_redesign/images/sitios/';
  var CAMARA = '<path d="M-9 -5h4l2 -3h6l2 3h4v11h-18z"/><circle cy=".6" r="3.1"/>';

  // Flecha y cámara; la zona transparente hace que también se puedan pulsar.
  function pista(ancho, alto, x, y, flecha) {
    return '<svg class="esn-sitio__pista" viewBox="0 0 ' + ancho + ' ' + alto + '" aria-hidden="true" focusable="false">' +
      '<rect class="esn-sitio__zona" width="' + ancho + '" height="' + alto + '"/>' +
      '<path d="' + flecha + '"/><g transform="translate(' + x + ' ' + y + ')">' + CAMARA + '</g></svg>';
  }

  var SITIOS = [
    {
      clave: 'triana',
      dentro: '.esn-pack',
      texto: 'Fotos del puente de Triana',
      dibujo: pista(78, 66, 65, 12, 'M51 18q-28 8 -42 42M3 48l5 13l10 -8')
    },
    {
      clave: 'giralda',
      dentro: '.esn-pasos',
      texto: 'Fotos de la Giralda y la Catedral',
      dibujo: pista(66, 58, 54, 12, 'M41 20q-20 8 -36 34M5 41l-1 13l12 -4')
    },
    {
      clave: 'plaza',
      dentro: '#textocabecera',
      texto: 'Fotos de la Plaza de España',
      dibujo: pista(76, 32, 63, 20, 'M48 22q-24 1 -43 -14M17 7l-13 0l5 12')
    },
    {
      clave: 'oro',
      dentro: '#show_bg_2',
      suelto: true,
      texto: 'Fotos de la Torre del Oro',
      dibujo: pista(66, 40, 53, 27, 'M40 28q-24 1 -32 -22M2 14l6 -9l9 6')
    },
    {
      clave: 'flamencas',
      dentro: '.esn-tiktok',
      suelto: true,
      texto: 'Fotos de sevillanas y Feria',
      dibujo: '<svg class="esn-sitio__abanico" viewBox="-26 -29 52 52" aria-hidden="true" focusable="false"><g transform="rotate(12)"><path d="M0 12L-24 -4A29 29 0 0 1 24 -4Z" fill="#c4204f"/><path d="M0 12L-16 -11M0 12L-8 -15M0 12L0 -17M0 12L8 -15M0 12L16 -11" stroke="#ffd9a0" stroke-width="1.2"/><circle cy="11" r="2.4" fill="#4b2354"/></g></svg>' +
        pista(72, 58, 58, 12, 'M45 20q-26 8 -38 34M9 41l-3 14l13 -4')
    }
  ];

  function initSitios() {
    if (!document.body.classList.contains('path-frontpage') || !window.esnCrearGaleria) {
      return;
    }
    var abrirGaleria = null;

    SITIOS.forEach(function (sitio) {
      var pieza = document.querySelector('.path-frontpage ' + sitio.dentro);
      // Los sueltos cuelgan de su propia pieza; los demás dibujos, del bloque.
      var fondo = pieza && (sitio.suelto ? pieza : pieza.closest('.region-highlighted > .block'));
      if (!fondo) {
        return;
      }
      var boton = document.createElement('button');
      var texto = document.createElement('span');
      boton.type = 'button';
      boton.className = 'esn-sitio esn-sitio--' + sitio.clave;
      boton.setAttribute('aria-haspopup', 'dialog');
      boton.innerHTML = sitio.dibujo;
      texto.className = 'esn-sitio__texto';
      texto.textContent = sitio.texto;
      boton.appendChild(texto);
      boton.addEventListener('click', function () {
        abrirGaleria = abrirGaleria || window.esnCrearGaleria(BASE);
        abrirGaleria(sitio.clave, sitio.texto);
      });
      // Al tabular, en el orden en que se ve: el puente y la foto van después
      // del contenido y los demás dibujos, antes.
      fondo[sitio.clave === 'triana' || sitio.clave === 'oro' ? 'append' : 'prepend'](boton);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSitios);
  }
  else {
    initSitios();
  }
})();
