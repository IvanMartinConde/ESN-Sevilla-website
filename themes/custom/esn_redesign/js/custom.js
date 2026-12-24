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
   * Portada: el contenido de cada sección aparece y sube un poco la primera
   * vez que se llega a él; lo que entra a la vez (fotos, tarjetas) lo hace
   * una pieza detrás de otra. El próximo evento no está: lo descubre la niebla
   * (js/nubes.js). Solo se esconde lo que aún queda por debajo de
   * la pantalla. Se anima "translate" y no "transform" porque los objetos del
   * pack y las tarjetas ya usan transform para sus propios gestos.
   */
  function initEntradas() {
    if (reduceMotion.matches || !('IntersectionObserver' in window) || !Element.prototype.animate ||
        !document.body.classList.contains('path-frontpage')) {
      return;
    }
    var piezas = document.querySelectorAll([
      '.esn-pack > *',
      '.esn-viajes__titulo',
      '.esn-viajes__viaje',
      '.esn-pasos__titulo',
      '.esn-paso',
      '#show_bg_2',
      '.esn-insta-header',
      '.esn-carousel-container',
      '.esn-tiktok__cabecera',
      '.esn-tiktok__lista',
      '.esn-tiktok__pie',
      '.esn-donde > *'
    ].join(','));

    var vigia = new IntersectionObserver(function (entradas) {
      var orden = 0;
      entradas.forEach(function (entrada) {
        var pieza = entrada.target;
        if (!entrada.isIntersecting) {
          return;
        }
        vigia.unobserve(pieza);
        pieza.classList.remove('esn-espera');
        // Si se llega desde abajo (saltando al final y subiendo), ya está.
        if (entrada.boundingClientRect.top < 0) {
          return;
        }
        pieza.animate(
          {opacity: [0, 1], translate: ['0 24px', '0 0']},
          {
            duration: 600,
            delay: Math.min(orden, 8) * 60,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            fill: 'backwards'
          }
        );
        orden++;
      });
      // Bajando muy deprisa se puede saltar alguna: lo que ha quedado por
      // encima de la pantalla se muestra ya, sin animar.
      if (entradas.some(function (entrada) { return entrada.isIntersecting; })) {
        document.querySelectorAll('.esn-espera').forEach(function (pieza) {
          if (pieza.getBoundingClientRect().bottom < 0) {
            vigia.unobserve(pieza);
            pieza.classList.remove('esn-espera');
          }
        });
      }
    }, {rootMargin: '0px 0px -12% 0px'});

    piezas.forEach(function (pieza) {
      if (pieza.getBoundingClientRect().top > window.innerHeight) {
        pieza.classList.add('esn-espera');
        vigia.observe(pieza);
      }
    });

    // Si se activa "reducir movimiento" con la página abierta, sale todo ya.
    reduceMotion.addEventListener('change', function () {
      if (reduceMotion.matches) {
        vigia.disconnect();
        document.querySelectorAll('.esn-espera').forEach(function (pieza) {
          pieza.classList.remove('esn-espera');
        });
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initEntradas);
  }
  else {
    initEntradas();
  }

  /**
   * Silvio se aparta cuando estorba: donde ya vuela o corre otro Silvio (los
   * próximos eventos y el puente del pack), en los vídeos, en el mapa, en los
   * logos y en el pie; y, en móvil, mientras se baja por la página; al subir un
   * poco vuelve. Con el foco del teclado encima se queda.
   */
  function initSilvioAparte() {
    var silvio = document.querySelector('.esn-mascot-widget');
    if (!silvio) {
      return;
    }
    var movil = window.matchMedia('(max-width: 768px)');
    // El puente es parte del fondo: esta marca invisible dice dónde está.
    var pack = document.querySelector('.path-frontpage .region-highlighted .esn-pack');
    if (pack) {
      var puente = document.createElement('span');
      puente.className = 'esn-puente';
      pack.closest('.block').appendChild(puente);
    }
    var zonas = document.querySelectorAll('.esn-video, .esn-destacado, .esn-puente, .esn-tiktok, .esn-donde, #block-esn-redesign-partners-footer, .site-footer');
    var enZona = new Set();
    var bajando = false;
    var ultimo = window.scrollY;

    function pintar() {
      var apartar = enZona.size > 0 || (movil.matches && bajando);
      silvio.classList.toggle('is-apartado', apartar && !silvio.contains(document.activeElement));
    }

    if ('IntersectionObserver' in window) {
      var vigia = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (entrada) {
          enZona[entrada.isIntersecting ? 'add' : 'delete'](entrada.target);
        });
        pintar();
      });
      zonas.forEach(function (zona) {
        vigia.observe(zona);
      });
    }

    window.addEventListener('scroll', function () {
      var y = Math.max(0, window.scrollY);
      // Menos de 10 px no cuenta: así no parpadea con el temblor del dedo.
      if (Math.abs(y - ultimo) < 10 && y > 0) {
        return;
      }
      bajando = y > ultimo && y > 80;
      ultimo = y;
      pintar();
    }, {passive: true});
    movil.addEventListener('change', pintar);
    silvio.addEventListener('focusout', function () {
      window.setTimeout(pintar);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSilvioAparte);
  }
  else {
    initSilvioAparte();
  }

  /**
   * Menú en móvil: el botón «Menú» abre la lista encima de la página. Se
   * cierra con el mismo botón, al tocar fuera, con Escape, al salir con el
   * tabulador o al elegir idioma. En pantallas grandes el botón no se ve.
   */
  function initMenuMovil() {
    var menu = document.querySelector('#block-supperfishesn');
    var boton = menu && menu.querySelector('.esn-menu-boton');
    if (!boton) {
      return;
    }
    var velo = document.createElement('div');
    velo.className = 'esn-menu-velo';
    document.body.appendChild(velo);

    function abierto() {
      return boton.getAttribute('aria-expanded') === 'true';
    }

    function abrir(si) {
      boton.setAttribute('aria-expanded', String(si));
      menu.classList.toggle('menu-abierto', si);
      velo.classList.toggle('is-visible', si);
    }

    function cerrar() {
      if (abierto()) {
        abrir(false);
      }
    }

    boton.addEventListener('click', function () {
      abrir(!abierto());
    });
    velo.addEventListener('click', cerrar);
    menu.addEventListener('click', function (evento) {
      if (evento.target.closest('[data-idioma]')) {
        cerrar();
        boton.focus({preventScroll: true});
      }
    });
    menu.addEventListener('focusout', function (evento) {
      if (evento.relatedTarget && !menu.contains(evento.relatedTarget)) {
        cerrar();
      }
    });
    // En la fase de captura: si hay un submenú abierto, Escape cierra primero
    // ese (initSubmenus) y el menú se queda.
    document.addEventListener('keydown', function (evento) {
      if (evento.key === 'Escape' && abierto() && !menu.querySelector('.esn-submenu-boton[aria-expanded="true"]')) {
        cerrar();
        boton.focus();
      }
    }, true);
    window.matchMedia('(max-width: 768px)').addEventListener('change', cerrar);
    // Al volver atrás, el navegador puede recuperar la página tal como estaba.
    window.addEventListener('pagehide', cerrar);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMenuMovil);
  }
  else {
    initMenuMovil();
  }

  /**
   * Submenús en móvil: junto a cada opción con submenú se añade un botón con
   * la flecha que abre su lista. El nombre sigue llevando a su página. Se
   * cierra con la misma flecha, al tocar fuera o con Escape.
   */
  function initSubmenus() {
    var botones = [];

    function abrir(boton, abierto) {
      boton.setAttribute('aria-expanded', String(abierto));
      boton.parentElement.classList.toggle('submenu-abierto', abierto);
    }

    function cerrarTodos(salvo) {
      botones.forEach(function (boton) {
        if (boton !== salvo) {
          abrir(boton, false);
        }
      });
    }

    document.querySelectorAll('#block-supperfishesn .content > ul.menu > li.menu-item--expanded').forEach(function (opcion, i) {
      var enlace = opcion.querySelector(':scope > a');
      var lista = opcion.querySelector(':scope > ul.menu');
      if (!enlace || !lista) {
        return;
      }
      lista.id = lista.id || 'esn-submenu-' + i;
      var boton = document.createElement('button');
      boton.type = 'button';
      boton.className = 'esn-submenu-boton';
      boton.setAttribute('aria-expanded', 'false');
      boton.setAttribute('aria-controls', lista.id);
      boton.setAttribute('aria-label', 'Más páginas de ' + enlace.textContent.trim());
      boton.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
      boton.addEventListener('click', function () {
        cerrarTodos(boton);
        abrir(boton, boton.getAttribute('aria-expanded') !== 'true');
      });
      enlace.after(boton);
      opcion.classList.add('tiene-boton');
      botones.push(boton);
    });

    if (!botones.length) {
      return;
    }
    document.addEventListener('click', function (evento) {
      if (!evento.target.closest('#block-supperfishesn')) {
        cerrarTodos();
      }
    });
    document.addEventListener('keydown', function (evento) {
      var abierto = document.querySelector('.esn-submenu-boton[aria-expanded="true"]');
      if (evento.key === 'Escape' && abierto) {
        abrir(abierto, false);
        abierto.focus();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSubmenus);
  }
  else {
    initSubmenus();
  }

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
   * Próximos eventos de la portada, cada uno en una entrada
   * (templates/block/block--destacadodelmes.html.twig).
   *
   * La portada puede venir de la caché de Drupal con un evento que ya pasó:
   * se quita aquí (cada entrada lleva en data-fin cuándo acaba su día). Si no
   * queda ninguno, se quita el bloque entero.
   */
  function initDestacado() {
    var bloque = document.querySelector('.esn-destacado');
    if (!bloque) {
      return;
    }
    var ahora = Date.now();
    var mandos = bloque.querySelector('.esn-destacado__mandos');
    var entradas = Array.prototype.filter.call(bloque.querySelectorAll('.esn-entrada'), function (entrada) {
      if (Number(entrada.getAttribute('data-fin')) > ahora) {
        return true;
      }
      entrada.remove();
      return false;
    });
    if (!entradas.length) {
      bloque.remove();
      return;
    }
    // Si la foto no carga, se ve el azulejo de debajo.
    entradas.forEach(function (entrada) {
      var foto = entrada.querySelector('img');
      if (foto) {
        foto.addEventListener('error', function () {
          foto.remove();
        });
        if (foto.complete && foto.currentSrc && !foto.naturalWidth) {
          foto.remove();
        }
      }
    });

    var actual = 0;
    var temporizador = null;

    // Las que no se ven tienen visibility: hidden, así que ni el teclado ni los
    // lectores de pantalla entran en ellas.
    function mostrar(indice) {
      actual = (indice + entradas.length) % entradas.length;
      entradas.forEach(function (entrada, i) {
        entrada.classList.toggle('is-activa', i === actual);
      });
      if (mandos) {
        mandos.querySelector('.esn-destacado__cuenta').textContent = (actual + 1) + ' de ' + entradas.length;
      }
    }
    mostrar(0);

    if (entradas.length < 2) {
      if (mandos) {
        mandos.remove();
        bloque.querySelector('.esn-destacado__titulo').textContent = 'Próximo evento';
      }
      return;
    }

    // Pasa solo cada 6 s; se para con el ratón o el teclado encima y con
    // "reducir movimiento" activado. En cuanto se usa una flecha, ya no pasa
    // solo: manda quien está mirando.
    var solo = true;
    function parar() {
      clearInterval(temporizador);
      temporizador = null;
    }
    function arrancar() {
      parar();
      if (solo && !reduceMotion.matches) {
        temporizador = setInterval(function () {
          mostrar(actual + 1);
        }, 6000);
      }
    }

    mandos.addEventListener('click', function (evento) {
      var flecha = evento.target.closest('.esn-destacado__flecha');
      if (flecha) {
        solo = false;
        parar();
        mostrar(actual + Number(flecha.getAttribute('data-paso')));
      }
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
    arrancar();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDestacado);
  }
  else {
    initDestacado();
  }

  /**
   * Logos de colaboradores: se repite la lista para que la fila pase entera y
   * sin saltos (css/footer.css). La copia es solo para la vista: ni el teclado
   * ni los lectores de pantalla entran en ella.
   *
   * Al recorrerlos con el teclado, el elegido siempre queda a la vista. Al
   * salir, la fila vuelve al principio y sigue sola.
   */
  function initLogos() {
    var fila = document.querySelector('.view-partner-footer');
    if (!fila) {
      return;
    }
    var lista = fila.querySelector('ul');
    // Si caben todos en la fila, se quedan quietos.
    if (lista && lista.scrollWidth > fila.clientWidth) {
      var logos = Array.prototype.slice.call(lista.children);
      logos.forEach(function (logo) {
        var copia = logo.cloneNode(true);
        copia.classList.add('esn-logo-copia');
        copia.setAttribute('aria-hidden', 'true');
        copia.querySelectorAll('a').forEach(function (enlace) {
          enlace.tabIndex = -1;
        });
        lista.appendChild(copia);
      });
      // Siempre a la misma velocidad, haya los que haya.
      lista.style.setProperty('--duracion', (logos.length * 1.9).toFixed(1) + 's');
      lista.classList.add('esn-logos-seguidos');
    }
    fila.addEventListener('focusin', function (evento) {
      if (evento.target.matches(':focus-visible')) {
        evento.target.scrollIntoView({ block: 'nearest', inline: 'center' });
      }
    });
    fila.addEventListener('focusout', function (evento) {
      if (!fila.contains(evento.relatedTarget)) {
        fila.scrollLeft = 0;
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLogos);
  }
  else {
    initLogos();
  }

  /**
   * Enlaces que abren otra pestaña: avisan al dejar el ratón encima y a los
   * lectores de pantalla. Los vídeos de TikTok se quedan fuera porque se ven
   * en la propia página. js/viajes.js usa el mismo aviso en sus enlaces.
   */
  window.esnAvisarPestana = function (enlace) {
    var aviso = document.getElementById('esn-aviso-pestana');
    if (!aviso) {
      aviso = document.createElement('span');
      aviso.id = 'esn-aviso-pestana';
      aviso.hidden = true;
      aviso.textContent = 'Se abre en otra pestaña';
      document.body.appendChild(aviso);
    }
    if (!enlace.title) {
      enlace.title = aviso.textContent;
    }
    if (!enlace.hasAttribute('aria-describedby')) {
      enlace.setAttribute('aria-describedby', aviso.id);
    }
  };

  function initAvisos() {
    document.querySelectorAll('a[target="_blank"]:not(.esn-tiktok__enlace)').forEach(window.esnAvisarPestana);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAvisos);
  }
  else {
    initAvisos();
  }
})();
