/**
 * @file
 * Elegir el punto de un local pulsando en la maqueta. Se guarda en la ciudad
 * («de norte a sur, de oeste a este, altura»), no en la imagen: así vale para
 * el dibujo de ordenador y para el de móvil.
 */
(function (Drupal, ajustes) {
  'use strict';
  Drupal.behaviors.esnElegirPunto = {
    attach: function (contexto) {
      var hueco = contexto.querySelector && contexto.querySelector('.esn-elegir-punto');
      if (!hueco || hueco.dataset.listo || !ajustes.esnDescuentos) { return; }
      hueco.dataset.listo = '1';

      var campo = hueco.querySelector('input[type="text"]');
      var m = ajustes.esnDescuentos.maqueta;
      var ALTO = 0.45; // un tejado normal

      var mapa = document.createElement('div');
      mapa.className = 'esn-elegir-punto__mapa';
      var img = document.createElement('img');
      img.src = ajustes.esnDescuentos.imagen;
      img.alt = 'Maqueta de Sevilla: pulsa donde está el local';
      var marca = document.createElement('span');
      mapa.append(img, marca);
      var quitar = document.createElement('button');
      quitar.type = 'button';
      quitar.className = 'button';
      quitar.textContent = 'Quitar del mapa';
      campo.after(mapa, quitar);

      function pintar() {
        var p = campo.value.trim().split(/\s+/).map(Number);
        var hay = p.length >= 2 && !p.some(isNaN);
        marca.hidden = quitar.hidden = !hay;
        if (!hay) { return; }
        var h = p.length > 2 ? p[2] : ALTO;
        marca.style.left = (m[0][0] + p[0] * m[1][0] + p[1] * m[2][0] + h * m[3][0]) + '%';
        marca.style.top = (m[0][1] + p[0] * m[1][1] + p[1] * m[2][1] + h * m[3][1]) + '%';
      }

      mapa.addEventListener('click', function (e) {
        var c = mapa.getBoundingClientRect();
        var x = (e.clientX - c.left) / c.width * 100 - m[0][0] - ALTO * m[3][0];
        var y = (e.clientY - c.top) / c.height * 100 - m[0][1] - ALTO * m[3][1];
        var det = m[1][0] * m[2][1] - m[2][0] * m[1][1];
        var sur = (x * m[2][1] - m[2][0] * y) / det;
        var este = (m[1][0] * y - x * m[1][1]) / det;
        // Fuera de la maqueta no hay nada que marcar.
        if (sur < 0 || sur > 20 || este < 0 || este > 11.5) { return; }
        campo.value = sur.toFixed(2) + ' ' + este.toFixed(2) + ' ' + ALTO;
        pintar();
      });
      quitar.addEventListener('click', function () {
        campo.value = '';
        pintar();
      });
      campo.addEventListener('input', pintar);
      pintar();
    }
  };
})(Drupal, drupalSettings);
