/**
 * @file
 * La barra de toda la web: mira qué tiene debajo de su línea central y se pone
 * el tono. El estilo está en css/barra.css.
 */
(function () {
  'use strict';

  // Partes que pueden ser oscuras; se mira su color de fondo en cada página.
  var CANDIDATAS = '.esn-tarjeta, .esn-quienes, .featured-bottom, .site-footer';

  function init() {
    var barra = document.querySelector('#header');
    if (!barra) {
      return;
    }
    // Solo en la portada: el vídeo, con su título y sus botones, y el atardecer
    // de los vídeos de TikTok, que ya es oscuro en su último trozo.
    var video = document.querySelector('.path-frontpage .esn-video');
    var nube = video ? video.querySelector('.esn-nubes__orilla') : null;
    var piezas = video ? video.querySelectorAll('.esn-video__textos, .esn-video__mandos') : [];
    var atardecer = document.querySelector('.path-frontpage .esn-tiktok');
    var oscuras = Array.prototype.filter.call(document.querySelectorAll(CANDIDATAS), esOscura);
    // Los valores de la página ESN: empiezan al atardecer y enseguida es de noche.
    var noche = document.querySelector('.esn-que__valores');
    var pendiente = false;

    // Su primer color opaco (de un degradado, el de arriba) es oscuro.
    function esOscura(elemento) {
      var estilo = window.getComputedStyle(elemento);
      var colores = (estilo.backgroundImage + ' ' + estilo.backgroundColor).match(/rgba?\([^)]+\)/g) || [];
      for (var i = 0; i < colores.length; i++) {
        var c = colores[i].match(/[\d.]+/g).map(Number);
        if (c.length < 4 || c[3] > 0.5) {
          return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2] < 110;
        }
      }
      return false;
    }

    // Hasta dónde llega el vídeo: hasta las nubes de su pie (js/nubes.js), que
    // ya son claras. Los primeros 130px de su imagen son casi transparentes.
    function finDelVideo() {
      var fin = video.getBoundingClientRect().bottom;
      return nube ? Math.min(fin, nube.getBoundingClientRect().top + 130) : fin;
    }

    // El título y los botones del vídeo pasan por detrás de la barra al bajar:
    // se desvanecen antes de llegar para que no se mezclen con el menú.
    function desvanecer(borde) {
      piezas.forEach(function (pieza) {
        var hueco = pieza.getBoundingClientRect().top - borde;
        var alPrincipio = hueco + window.scrollY;
        var visible = window.scrollY <= 0 ? 1 : Math.max(0, Math.min(1, hueco / Math.max(1, Math.min(90, alPrincipio))));
        pieza.style.opacity = visible === 1 ? '' : visible.toFixed(2);
        pieza.style.pointerEvents = visible < 0.2 ? 'none' : '';
      });
    }

    function mirar() {
      pendiente = false;
      var caja = barra.getBoundingClientRect();
      var y = caja.top + caja.height / 2;
      var debajo = function (elemento) {
        var r = elemento.getBoundingClientRect();
        return r.height > 0 && r.top <= y && r.bottom > y;
      };
      var sobreVideo = false;
      var oscura = false;
      if (video) {
        desvanecer(caja.bottom);
        var fin = finDelVideo();
        var queda = Math.min(40, fin - caja.bottom);
        barra.style.setProperty('--barra-sombra', Math.max(queda, 0) + 'px');
        sobreVideo = fin > y;
        // El vídeo ya no llega hasta abajo: cristal oscuro, para que el logo no
        // caiga sobre lo claro.
        oscura = sobreVideo && queda < 0;
      }
      if (!sobreVideo) {
        oscura = oscuras.some(debajo) ||
          !!atardecer && debajo(atardecer) && atardecer.getBoundingClientRect().bottom - y < 170 ||
          !!noche && debajo(noche) && y - noche.getBoundingClientRect().top > 110;
      }
      barra.classList.toggle('is-oscura', oscura);
      barra.classList.toggle('is-clara', !sobreVideo && !oscura);
    }

    function pedir() {
      if (!pendiente) {
        pendiente = true;
        window.requestAnimationFrame(mirar);
      }
    }

    window.addEventListener('scroll', pedir, {passive: true});
    window.addEventListener('resize', pedir);
    window.addEventListener('load', pedir);
    mirar();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  }
  else {
    init();
  }
})();
