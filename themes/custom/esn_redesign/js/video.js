/**
 * @file
 * Vídeo de entrada de la portada y barra que cambia de color al bajar.
 * El bloque está en bloques/video-portada.html y el estilo en css/video.css.
 */
(function () {
  'use strict';

  var ICONOS = {
    sinSonido: '<path d="M11 5L6.5 9H3v6h3.5L11 19z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
    conSonido: '<path d="M11 5L6.5 9H3v6h3.5L11 19z"/><path d="M15.5 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11"/>',
    pausa: '<path d="M9 6v12M15 6v12"/>',
    seguir: '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>'
  };

  function icono(nombre) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + ICONOS[nombre] + '</svg>';
  }

  /**
   * El vídeo. El bloque dice qué archivo es (data-video y, para móviles,
   * data-video-movil); sin él se queda la foto y no hay botones. Empieza solo
   * y en silencio: con sonido los navegadores no dejan. Con «reducir
   * movimiento» o el ahorro de datos espera a que se pulse el botón.
   */
  function initVideo(seccion) {
    var estrecha = window.matchMedia('(max-width: 768px), (max-height: 480px)').matches;
    var archivo = (estrecha && seccion.getAttribute('data-video-movil')) || seccion.getAttribute('data-video');
    if (!archivo) {
      return;
    }
    var conexion = navigator.connection;
    // ¿Quiere verlo? Cambia con el botón de pausa. Si se detiene porque ha
    // salido de la pantalla, sigue queriendo y continúa al volver.
    var quiere = !window.matchMedia('(prefers-reduced-motion: reduce)').matches && !(conexion && conexion.saveData);
    var aLaVista = true;

    var pelicula = document.createElement('video');
    pelicula.className = 'esn-video__pelicula';
    pelicula.muted = true;
    pelicula.defaultMuted = true;
    pelicula.loop = true;
    pelicula.playsInline = true;
    pelicula.preload = quiere ? 'metadata' : 'none';
    pelicula.tabIndex = -1;
    pelicula.setAttribute('aria-hidden', 'true');
    pelicula.src = archivo;

    var linea = document.createElement('div');
    linea.className = 'esn-video__linea';
    linea.setAttribute('aria-hidden', 'true');
    linea.innerHTML = '<span></span>';

    var mandos = document.createElement('div');
    mandos.className = 'esn-video__mandos';
    var pausa = document.createElement('button');
    var sonido = document.createElement('button');
    pausa.type = 'button';
    pausa.className = 'esn-video__boton';
    sonido.type = 'button';
    sonido.className = 'esn-video__boton esn-video__boton--sonido';
    mandos.append(pausa, sonido);

    function pintar() {
      pausa.innerHTML = icono(quiere ? 'pausa' : 'seguir');
      pausa.setAttribute('aria-label', quiere ? 'Pausar el vídeo' : 'Reproducir el vídeo');
      sonido.innerHTML = icono(pelicula.muted ? 'sinSonido' : 'conSonido') + '<span>' + (pelicula.muted ? 'Activar sonido' : 'Quitar sonido') + '</span>';
    }

    function ajustar() {
      if (!quiere || !aLaVista || document.hidden) {
        pelicula.pause();
        return;
      }
      var intento = pelicula.play();
      if (intento) {
        intento.catch(function (error) {
          // El navegador no deja (ahorro de batería, por ejemplo): se queda la
          // foto con el botón de reproducir.
          if (error.name === 'NotAllowedError') {
            quiere = false;
            pintar();
          }
        });
      }
    }

    pausa.addEventListener('click', function () {
      quiere = !quiere;
      pintar();
      ajustar();
    });
    sonido.addEventListener('click', function () {
      pelicula.muted = !pelicula.muted;
      if (!pelicula.muted) {
        quiere = true;
      }
      pintar();
      ajustar();
    });

    pelicula.addEventListener('playing', function () {
      pelicula.classList.add('is-visible');
    });
    // Si el archivo falla, como si no hubiera vídeo.
    pelicula.addEventListener('error', function () {
      pelicula.remove();
      linea.remove();
      mandos.remove();
    });

    var avance = linea.firstChild;
    var pendiente = null;
    function avanzar() {
      pendiente = null;
      if (pelicula.duration) {
        avance.style.transform = 'scaleX(' + (pelicula.currentTime / pelicula.duration) + ')';
      }
      if (!pelicula.paused) {
        pendiente = window.requestAnimationFrame(avanzar);
      }
    }
    pelicula.addEventListener('play', function () {
      if (!pendiente) {
        avanzar();
      }
    });

    pintar();
    seccion.querySelector('picture').after(pelicula);
    seccion.querySelector('.esn-video__textos').append(linea);
    seccion.querySelector('.esn-video__pie').append(mandos);

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entradas) {
        aLaVista = entradas[entradas.length - 1].isIntersecting;
        ajustar();
      }, {threshold: 0.15}).observe(seccion);
    }
    else {
      ajustar();
    }
    document.addEventListener('visibilitychange', ajustar);
  }

  /**
   * La barra: mira qué tiene debajo de su línea central y se pone el tono.
   */
  function initBarra(seccion) {
    var barra = document.querySelector('#header');
    if (!barra) {
      return;
    }
    // Las partes oscuras de la portada; el resto es claro.
    var oscuras = document.querySelectorAll('.featured-bottom, .site-footer');
    // El atardecer de los vídeos de TikTok ya es oscuro en su último trozo.
    var atardecer = document.querySelector('.esn-tiktok');
    // El título y los botones del vídeo.
    var piezas = seccion.querySelectorAll('.esn-video__textos, .esn-video__mandos');
    var pendiente = false;

    // Al bajar pasan por detrás de la barra: se desvanecen antes de llegar para
    // que no se mezclen con el menú.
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
      desvanecer(caja.bottom);
      var queda = Math.min(40, seccion.getBoundingClientRect().bottom - caja.bottom);
      barra.style.setProperty('--barra-sombra', Math.max(queda, 0) + 'px');
      var y = caja.top + caja.height / 2;
      var debajo = function (elemento) {
        var r = elemento.getBoundingClientRect();
        return r.height > 0 && r.top <= y && r.bottom > y;
      };
      var video = debajo(seccion);
      // El vídeo ya no llega hasta abajo: cristal oscuro, para que el logo no
      // caiga sobre lo claro.
      var acaba = video && queda < 0;
      var oscura = acaba || !video && (Array.prototype.some.call(oscuras, debajo) ||
        (atardecer && debajo(atardecer) && atardecer.getBoundingClientRect().bottom - y < 170));
      barra.classList.toggle('is-oscura', !!oscura);
      barra.classList.toggle('is-clara', !video && !oscura);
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

  function init() {
    var seccion = document.querySelector('.path-frontpage .esn-video');
    if (seccion) {
      initVideo(seccion);
      initBarra(seccion);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  }
  else {
    init();
  }
})();
