/**
 * Portada: vídeos de TikTok en un móvil.
 *
 * Los vídeos se eligen en el bloque de Drupal: un <li data-video="número">
 * por vídeo. TikTok se carga cuando alguien pulsa para ver uno.
 *
 * En ordenador, además, el del centro arranca solo y sin sonido al llegar a la
 * sección (los navegadores no dejan que empiece con sonido), pero únicamente
 * si el visitante ha aceptado las cookies: TikTok pone las suyas.
 */
(function () {
  'use strict';

  var TIKTOK = 'https://www.tiktok.com';
  var ordenador = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 769px)');
  var menosMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');

  /**
   * ¿Ha aceptado las cookies? Lo guarda el aviso (módulo COOKiES). Si algún
   * día se da de alta un servicio "tiktok" en él, manda ese.
   */
  function cookiesAceptadas() {
    var galleta = document.cookie.match(/(?:^|; )cookiesjsr=([^;]*)/);
    try {
      var servicios = JSON.parse(decodeURIComponent(galleta[1]));
      return ('tiktok' in servicios ? servicios.tiktok : servicios.functional) === true;
    }
    catch (e) {
      return false;
    }
  }

  function iniciar(seccion) {
    var lista = seccion.querySelector('.esn-tiktok__lista');
    var pie = seccion.querySelector('.esn-tiktok__pie');
    var videos = Array.prototype.slice.call(seccion.querySelectorAll('.esn-tiktok__video'));
    var total = videos.length;
    if (!lista || !pie || total < 3) {
      return;
    }
    var actual = 0;
    var pantalla = null;
    var espera = 0;
    var aLaVista = false;
    var arranque = 0;
    var sola = false; // el vídeo que está puesto ha arrancado solo
    var sinArranque = false; // TikTok lo ha rechazado: no se insiste
    var estado = 0; // 1: reproduciéndose
    var seguir = false;

    /** Distancia al centro por el camino más corto (…, -1, 0, 1, …). */
    function distancia(i, centro) {
      var d = (i - centro) % total;
      if (d > total / 2) { d -= total; }
      if (d < -total / 2) { d += total; }
      return d;
    }

    /** Coloca los vídeos; "resto" es lo que se lleva arrastrado, en vídeos. */
    function colocar(resto) {
      var ancho = videos[0].offsetWidth;
      var estrecha = seccion.clientWidth < 769;
      var paso1 = ancho * (estrecha ? 0.98 : 1.1);
      var paso2 = ancho * (estrecha ? 1.6 : 1.8);
      videos.forEach(function (video, i) {
        var d = distancia(i, actual - (resto || 0));
        var a = Math.abs(d);
        var signo = d < 0 ? -1 : 1;
        var cerca = Math.min(a, 1);
        var lejos = Math.max(0, Math.min(a - 1, 1));
        var x = signo * (cerca * paso1 + lejos * (paso2 - paso1));
        var escala = 1 - 0.18 * cerca - 0.14 * lejos;
        var giro = -signo * (13 * cerca + 7 * lejos);
        video.style.transform = 'perspective(1100px) translateX(' + x.toFixed(1) + 'px) scale(' + escala.toFixed(3) + ') rotateY(' + giro.toFixed(1) + 'deg)';
        video.style.zIndex = String(10 - Math.round(a * 2));
        video.style.opacity = a > 2.4 ? '0' : '1';
      });
    }

    function marcar() {
      videos.forEach(function (video, i) {
        var enlace = video.querySelector('.esn-tiktok__enlace');
        var centro = i === actual;
        video.classList.toggle('is-centro', centro);
        // Los de los lados se manejan con las flechas; al tabulador solo
        // le interesa el que se puede reproducir.
        video.setAttribute('aria-hidden', centro ? 'false' : 'true');
        enlace.tabIndex = centro && !pantalla ? 0 : -1;
      });
    }

    function cerrar() {
      window.clearTimeout(espera);
      window.clearTimeout(arranque);
      estado = 0;
      seguir = false;
      if (pantalla) {
        pantalla.remove();
        pantalla = null;
      }
    }

    /** En ordenador, pone el del centro si la sección sigue a la vista. */
    function arrancarSola() {
      window.clearTimeout(arranque);
      if (pantalla || !aLaVista || sinArranque || !ordenador.matches || menosMovimiento.matches ||
          (navigator.connection && navigator.connection.saveData) || !cookiesAceptadas()) {
        return;
      }
      // Un respiro, para no cargar vídeos de quien solo pasa de largo.
      arranque = window.setTimeout(function () {
        if (aLaVista && !pantalla) {
          reproducir(true);
        }
      }, 600);
    }

    function ir(i) {
      cerrar();
      actual = (i + total) % total;
      marcar();
      colocar();
      arrancarSola();
    }

    /** Si TikTok no deja verlo aquí, se ofrece abrirlo allí. */
    function avisar() {
      window.clearTimeout(espera);
      if (!pantalla) {
        return;
      }
      if (sola) {
        // Nadie lo ha pedido: se vuelve a la portada sin molestar.
        sinArranque = true;
        cerrar();
        marcar();
        return;
      }
      var aviso = document.createElement('div');
      var texto = document.createElement('span');
      var enlace = document.createElement('a');
      aviso.className = 'esn-tiktok__aviso';
      texto.textContent = 'Este vídeo no se puede ver aquí ahora mismo.';
      enlace.href = videos[actual].querySelector('.esn-tiktok__enlace').href;
      enlace.target = '_blank';
      enlace.rel = 'noopener noreferrer';
      enlace.textContent = 'Verlo en TikTok';
      if (window.esnAvisarPestana) {
        window.esnAvisarPestana(enlace);
      }
      aviso.setAttribute('role', 'status');
      aviso.append(texto, enlace);
      pantalla.classList.remove('is-cargando');
      pantalla.replaceChildren(aviso);
    }

    function reproducir(automatico) {
      cerrar();
      sola = automatico === true;
      var video = videos[actual];
      var marco = document.createElement('iframe');
      marco.title = 'Vídeo de TikTok: ' + video.querySelector('.esn-tiktok__nombre').textContent;
      marco.allow = 'autoplay; fullscreen; encrypted-media; picture-in-picture';
      marco.allowFullscreen = true;
      marco.src = TIKTOK + '/player/v1/' + encodeURIComponent(video.getAttribute('data-video')) + '?autoplay=1&loop=1&rel=0&music_info=0&description=0' + (sola ? '&muted=1' : '');
      pantalla = document.createElement('div');
      pantalla.className = 'esn-tiktok__pantalla is-cargando';
      pantalla.append(marco);
      video.append(pantalla);
      marcar();
      if (!sola) {
        marco.focus({preventScroll: true});
      }
      // Si nadie lo ha pedido no hay prisa: mientras tanto se ve la portada.
      espera = window.setTimeout(avisar, sola ? 45000 : 20000);
    }

    window.addEventListener('message', function (evento) {
      var marco = pantalla && pantalla.querySelector('iframe');
      if (!marco || evento.origin !== TIKTOK || evento.source !== marco.contentWindow || !evento.data) {
        return;
      }
      if (evento.data.type === 'onPlayerReady' || evento.data.type === 'onStateChange') {
        window.clearTimeout(espera);
        if (evento.data.type === 'onStateChange') {
          estado = evento.data.value;
        }
        pantalla.classList.remove('is-cargando');
      }
      else if (evento.data.type === 'onPlayerError' && !/^3/.test(String((evento.data.value || {}).errorCode))) {
        // Los 3xxx son tropiezos al arrancar solo: el vídeo sigue ahí.
        avisar();
      }
    });

    // Arrastrar con el dedo o el ratón. En vertical, la página sigue su curso.
    var inicio = null;
    var movido = false;
    lista.addEventListener('pointerdown', function (evento) {
      if (evento.button === 0 && evento.isPrimary) {
        inicio = evento.clientX;
        movido = false;
      }
    });
    window.addEventListener('pointermove', function (evento) {
      if (inicio === null || !evento.isPrimary) {
        return;
      }
      var dx = evento.clientX - inicio;
      if (!movido && Math.abs(dx) < 8) {
        return;
      }
      if (!movido) {
        movido = true;
        cerrar();
        seccion.classList.add('is-arrastrando');
      }
      colocar(Math.max(-1.4, Math.min(1.4, dx / (videos[0].offsetWidth * 1.1))));
    });
    function soltar(evento) {
      if (inicio === null || !evento.isPrimary) {
        return;
      }
      var dx = evento.clientX - inicio;
      inicio = null;
      seccion.classList.remove('is-arrastrando');
      if (movido) {
        ir(evento.type === 'pointerup' && Math.abs(dx) > 45 ? actual - (dx < 0 ? -1 : 1) : actual);
      }
    }
    window.addEventListener('pointerup', soltar);
    window.addEventListener('pointercancel', soltar);
    lista.addEventListener('dragstart', function (evento) {
      evento.preventDefault();
    });

    lista.addEventListener('click', function (evento) {
      var enlace = evento.target.closest('.esn-tiktok__enlace');
      if (!enlace) {
        return;
      }
      // Con Ctrl, Mayús… se abre en TikTok, como cualquier enlace.
      if (!movido && (evento.ctrlKey || evento.metaKey || evento.shiftKey)) {
        return;
      }
      evento.preventDefault();
      if (movido) {
        movido = false;
        return;
      }
      var i = videos.indexOf(enlace.closest('.esn-tiktok__video'));
      if (i === actual) {
        reproducir(false);
      }
      else {
        ir(i);
      }
    });

    [['antes', 'Vídeo anterior', -1], ['despues', 'Vídeo siguiente', 1]].forEach(function (f) {
      var boton = document.createElement('button');
      boton.type = 'button';
      boton.className = 'esn-tiktok__flecha esn-tiktok__flecha--' + f[0];
      boton.setAttribute('aria-label', f[1]);
      boton.addEventListener('click', function () {
        ir(actual + f[2]);
      });
      pie[f[2] < 0 ? 'prepend' : 'append'](boton);
    });

    // Al llegar arranca (en ordenador); al alejarse se para y, al volver, sigue.
    function mandar(orden) {
      var marco = pantalla && pantalla.querySelector('iframe');
      if (marco) {
        marco.contentWindow.postMessage({type: orden, 'x-tiktok-player': true}, TIKTOK);
      }
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entradas) {
        var entrada = entradas[entradas.length - 1];
        aLaVista = entrada.intersectionRatio >= 0.6;
        if (aLaVista) {
          if (seguir) {
            seguir = false;
            mandar('play');
          }
          arrancarSola();
        }
        else {
          window.clearTimeout(arranque);
          if (!entrada.isIntersecting && estado === 1) {
            seguir = true;
            mandar('pause');
          }
        }
      }, {threshold: [0, 0.6]}).observe(lista);
    }
    // Si acepta las cookies con la sección delante, arranca en ese momento.
    document.addEventListener('cookiesjsrUserConsent', function () {
      window.setTimeout(arrancarSola, 100);
    });
    window.addEventListener('resize', function () {
      colocar();
    });

    videos.forEach(function (video) {
      video.querySelector('.esn-tiktok__enlace').setAttribute('role', 'button');
      video.querySelector('.esn-tiktok__enlace').setAttribute('aria-label', 'Reproducir: ' + video.querySelector('.esn-tiktok__nombre').textContent);
    });
    seccion.classList.add('is-lista');
    marcar();
    colocar();
  }

  function buscar() {
    document.querySelectorAll('.esn-tiktok').forEach(iniciar);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', buscar);
  }
  else {
    buscar();
  }
})();
