/**
 * @file
 * JS del tema ESN Sevilla Redesign.
 */

(function () {
  'use strict';

  /**
   * Silvio 3D (widget de Instagram) gira solo porque el bloque lleva
   * auto-rotate y autoplay en su HTML. Si el visitante tiene activado
   * "reducir movimiento" en su sistema, lo dejamos quieto.
   */
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function updateMascot() {
    document.querySelectorAll('.esn-mascot-model').forEach(function (model) {
      if (reduceMotion.matches) {
        model.removeAttribute('auto-rotate');
        model.removeAttribute('autoplay');
        if (typeof model.pause === 'function') {
          model.pause();
        }
      }
      else {
        model.setAttribute('auto-rotate', '');
        model.setAttribute('autoplay', '');
        if (typeof model.play === 'function') {
          model.play();
        }
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', updateMascot);
  }
  else {
    updateMascot();
  }
  reduceMotion.addEventListener('change', updateMascot);

  /**
   * Pack ESNcard de la portada: cada objeto hace un gesto corto al pasar el
   * ratón por encima (o al tocarlo en móvil). La animación empieza y acaba
   * en la posición de reposo, así que no salta al quitar el ratón, y no se
   * reinicia si ya está en marcha. Con "reducir movimiento" no se mueve.
   */
  function giro(grados) {
    return grados.map(function (g) {
      return {transform: 'rotate(' + g + 'deg)', easing: 'ease-in-out'};
    });
  }

  var gestos = {
    // Se abanica desde el mango.
    abanico: {frames: giro([0, -7, 6, -4, 2, 0]), duration: 1100},
    // Se balancea colgado de la anilla, cada vez menos.
    abrebotellas: {frames: giro([0, 9, -7, 4, -2, 0]), duration: 1400},
    // Se mece desde las asas.
    bolsa: {frames: giro([0, 4, -3, 1.5, 0]), duration: 1200},
    // Ondea colgada de los hombros, como al sacudirla.
    camiseta: {
      frames: [
        {transform: 'rotate(0deg) skewX(0deg)', easing: 'ease-in-out'},
        {transform: 'rotate(-3deg) skewX(3deg)', easing: 'ease-in-out'},
        {transform: 'rotate(2.5deg) skewX(-2deg)', easing: 'ease-in-out'},
        {transform: 'rotate(-1deg) skewX(1deg)', easing: 'ease-in-out'},
        {transform: 'rotate(0deg) skewX(0deg)'}
      ],
      duration: 1200
    }
  };

  function initPack() {
    document.querySelectorAll('.esn-pack [data-gesto]').forEach(function (objeto) {
      var gesto = gestos[objeto.getAttribute('data-gesto')];
      var img = objeto.querySelector('img');
      if (!gesto || !img || typeof img.animate !== 'function') {
        return;
      }
      var animacion = null;

      function jugar() {
        if (reduceMotion.matches || (animacion && animacion.playState === 'running')) {
          return;
        }
        animacion = img.animate(gesto.frames, {duration: gesto.duration});
      }

      objeto.addEventListener('pointerenter', function (event) {
        if (event.pointerType === 'mouse') {
          jugar();
        }
      });
      objeto.addEventListener('click', jugar);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPack);
  }
  else {
    initPack();
  }

  /**
   * «Dónde estamos»: «Ver en el mapa» cambia el mapa a esa oficina.
   */
  function initDonde() {
    document.querySelectorAll('.esn-donde').forEach(function (seccion) {
      var iframe = seccion.querySelector('.esn-donde__mapa iframe');
      var botones = seccion.querySelectorAll('.esn-donde__ver');
      if (!iframe) {
        return;
      }
      botones.forEach(function (boton) {
        boton.addEventListener('click', function () {
          if (boton.getAttribute('aria-pressed') === 'true') {
            return;
          }
          botones.forEach(function (otro) {
            otro.setAttribute('aria-pressed', otro === boton ? 'true' : 'false');
          });
          iframe.src = 'https://www.google.com/maps?q=' + encodeURIComponent(boton.getAttribute('data-mapa')) + '&output=embed';
          iframe.title = 'Mapa: ' + boton.getAttribute('data-nombre');
        });
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDonde);
  }
  else {
    initDonde();
  }

  /**
   * Destacado de la portada: los eventos próximos
   * (templates/block/block--destacadodelmes.html.twig).
   *
   * La portada puede venir de la caché de Drupal con un evento que ya pasó:
   * se quita aquí (cada diapositiva lleva en data-fin cuándo acaba su día).
   * Si no queda ninguno, se quita el destacado entero.
   */
  function initDestacado() {
    var bloque = document.querySelector('.esn-destacado');
    if (!bloque) {
      return;
    }
    var ahora = Date.now();
    var slider = bloque.querySelector('.destacado-slider');
    var puntos = bloque.querySelectorAll('.destacado-dot');
    var slides = Array.prototype.slice.call(bloque.querySelectorAll('.destacado-slide'));

    slides = slides.filter(function (slide, i) {
      if (Number(slide.getAttribute('data-fin')) > ahora) {
        return true;
      }
      slide.remove();
      if (puntos[i]) {
        puntos[i].remove();
      }
      return false;
    });
    if (!slides.length) {
      bloque.remove();
      return;
    }
    puntos = Array.prototype.slice.call(bloque.querySelectorAll('.destacado-dot'));
    if (slides.length === 1) {
      bloque.querySelectorAll('.destacado-arrow, .destacado-dots').forEach(function (el) {
        el.remove();
      });
    }

    var actual = 0;
    var temporizador = null;

    function mostrar(indice) {
      actual = (indice + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        var activa = i === actual;
        slide.classList.toggle('active', activa);
        if (activa) {
          slide.removeAttribute('aria-hidden');
        }
        else {
          slide.setAttribute('aria-hidden', 'true');
        }
        slide.querySelectorAll('a').forEach(function (enlace) {
          if (activa) {
            enlace.removeAttribute('tabindex');
          }
          else {
            enlace.setAttribute('tabindex', '-1');
          }
        });
      });
      puntos.forEach(function (punto, i) {
        punto.classList.toggle('active', i === actual);
        if (i === actual) {
          punto.setAttribute('aria-current', 'true');
        }
        else {
          punto.removeAttribute('aria-current');
        }
      });
    }
    mostrar(0);

    if (slides.length < 2) {
      return;
    }

    // Pasa solo cada 4,5 s; se para con el ratón o el teclado encima y con
    // "reducir movimiento" activado.
    function parar() {
      clearInterval(temporizador);
      temporizador = null;
    }
    function arrancar() {
      parar();
      if (!reduceMotion.matches) {
        temporizador = setInterval(function () {
          mostrar(actual + 1);
        }, 4500);
      }
    }

    var anterior = bloque.querySelector('.destacado-arrow.prev');
    var siguiente = bloque.querySelector('.destacado-arrow.next');
    if (anterior) {
      anterior.addEventListener('click', function () {
        mostrar(actual - 1);
        arrancar();
      });
    }
    if (siguiente) {
      siguiente.addEventListener('click', function () {
        mostrar(actual + 1);
        arrancar();
      });
    }
    puntos.forEach(function (punto, i) {
      punto.addEventListener('click', function () {
        mostrar(i);
        arrancar();
      });
    });

    bloque.addEventListener('mouseenter', parar);
    bloque.addEventListener('mouseleave', arrancar);
    bloque.addEventListener('focusin', parar);
    bloque.addEventListener('focusout', function (evento) {
      if (!bloque.contains(evento.relatedTarget)) {
        arrancar();
      }
    });
    reduceMotion.addEventListener('change', arrancar);
    slider.setAttribute('aria-live', 'off');
    arrancar();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDestacado);
  }
  else {
    initDestacado();
  }
})();
