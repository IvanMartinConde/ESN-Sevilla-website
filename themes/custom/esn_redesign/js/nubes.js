/**
 * @file
 * Las nubes entre el vídeo de la portada y el próximo evento. Avanzan con el
 * desplazamiento: el borde sube y la niebla que tapa el evento se abre. El
 * estilo y las imágenes, en css/nubes.css.
 */
(function () {
  'use strict';

  function pieza(clase, padre) {
    var div = document.createElement('div');
    div.className = clase;
    padre.append(div);
    return div;
  }

  // De 0 a 1 entre a y b, arrancando y frenando con suavidad.
  function tramo(valor, a, b) {
    var t = Math.max(0, Math.min(1, (valor - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }

  function init() {
    var video = document.querySelector('.path-frontpage .esn-video');
    if (!video) {
      return;
    }
    var nubes = pieza('esn-nubes', video);
    nubes.setAttribute('aria-hidden', 'true');
    var detras = pieza('esn-nubes__detras', nubes);
    var orilla = pieza('esn-nubes__orilla', nubes);
    var textos = video.querySelector('.esn-video__pie');

    // Con «reducir movimiento» se queda el borde, quieto, y nada tapa el evento.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    var evento = document.querySelector('.path-frontpage .esn-destacado');
    var niebla = null;
    var fondo;
    var izquierda;
    var derecha;
    if (evento) {
      niebla = pieza('esn-niebla', evento);
      niebla.setAttribute('aria-hidden', 'true');
      fondo = pieza('esn-niebla__fondo', niebla);
      izquierda = pieza('esn-niebla__lado esn-niebla__lado--izquierda', niebla);
      derecha = pieza('esn-niebla__lado esn-niebla__lado--derecha', niebla);
    }

    var actual = null;
    var anterior = 0;
    var pendiente = null;

    // 0, el vídeo llena la pantalla; 1, el evento ha subido a algo más de la
    // mitad y ya tiene que verse entero.
    function meta() {
      var alto = window.innerHeight;
      return Math.max(0, Math.min(1, (alto - video.getBoundingClientRect().bottom) / (alto * 0.58)));
    }

    // Cuánto sube, en partes de --sube. Se pone en cada pieza y no en el bloque
    // para que el navegador no tenga que revisar todo lo que hay dentro.
    function subir(elemento, parte) {
      elemento.style.translate = '0 calc(var(--sube) * ' + (-parte).toFixed(4) + ')';
    }

    function pintar() {
      var sube = tramo(actual, 0, 0.7);
      subir(orilla, sube);
      subir(detras, sube * 1.35);
      subir(textos, sube);
      if (niebla) {
        var abre = tramo(actual, 0.3, 1);
        fondo.style.opacity = (1 - tramo(actual, 0.22, 0.72)).toFixed(3);
        izquierda.style.opacity = derecha.style.opacity = (1 - tramo(actual, 0.55, 1)).toFixed(3);
        izquierda.style.transform = 'translate3d(' + (-62 * abre).toFixed(2) + '%, 0, 0) scale(' + (1 + 0.12 * abre).toFixed(4) + ')';
        derecha.style.transform = 'translate3d(' + (62 * abre).toFixed(2) + '%, 0, 0) scale(' + (1 + 0.12 * abre).toFixed(4) + ')';
        niebla.classList.toggle('is-despejada', actual >= 1);
      }
    }

    // Sigue al desplazamiento con un poco de inercia, como algo que flota.
    function avanzar(ahora) {
      var fin = meta();
      var pasado = Math.min(64, ahora - anterior || 16);
      anterior = ahora;
      actual += (fin - actual) * (1 - Math.exp(-pasado / 110));
      if (Math.abs(fin - actual) < 0.002) {
        actual = fin;
      }
      pintar();
      pendiente = actual === fin ? null : window.requestAnimationFrame(avanzar);
    }

    function pedir() {
      if (!pendiente && actual !== meta()) {
        anterior = 0;
        pendiente = window.requestAnimationFrame(avanzar);
      }
    }

    actual = meta();
    pintar();
    window.addEventListener('scroll', pedir, {passive: true});
    window.addEventListener('resize', pedir);
    window.addEventListener('load', pedir);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  }
  else {
    init();
  }
})();
