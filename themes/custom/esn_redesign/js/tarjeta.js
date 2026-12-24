/**
 * @file
 * La tarjeta holográfica de la página ESNcard: entra girando, se inclina hacia
 * el ratón o sigue al dedo, y los reflejos se deslizan con el giro. En reposo no
 * hace nada. El estilo está en css/tarjeta.css.
 *
 * El formulario de más abajo se carga al acercarse a él o al pulsar el botón, no
 * al entrar: pesa 2,7 MB y deja cookies de Stripe.
 */
(function () {
  'use strict';
  var marco = document.querySelector('.esn-formulario__marco');
  var formulario = marco && marco.querySelector('iframe[data-formulario]');
  if (formulario) {
    var cargar = function () {
      if (formulario.src) { return; }
      var aviso = document.createElement('p');
      aviso.className = 'esn-formulario__cargando';
      aviso.textContent = 'Cargando el formulario…';
      marco.insertBefore(aviso, formulario);
      formulario.addEventListener('load', function () { aviso.remove(); }, {once: true});
      formulario.src = formulario.dataset.formulario;
    };
    document.querySelectorAll('a[href="#esn-formulario"]').forEach(function (enlace) {
      enlace.addEventListener('click', cargar);
    });
    // Al entrar en el formulario se le da el alto que piden los demás pasos.
    window.addEventListener('blur', function () {
      if (document.activeElement === formulario) {
        marco.classList.add('is-abierto');
      }
    });
    if ('IntersectionObserver' in window) {
      var vigia = new IntersectionObserver(function (vistos) {
        if (vistos.some(function (v) { return v.isIntersecting; })) {
          vigia.disconnect();
          cargar();
        }
      }, {rootMargin: '300px 0px'});
      vigia.observe(marco);
    }
    else {
      cargar();
    }
  }

  // Las dudas: abiertas en columnas y, en el móvil, plegadas.
  var dudas = document.querySelectorAll('.esn-formulario__dudas details');
  var estrecha = window.matchMedia('(max-width: 900px)');
  function plegar() {
    dudas.forEach(function (duda) {
      duda.open = !estrecha.matches;
      duda.querySelector('summary').tabIndex = estrecha.matches ? 0 : -1;
    });
  }
  dudas.forEach(function (duda) {
    duda.querySelector('summary').addEventListener('click', function (e) {
      if (!estrecha.matches) { e.preventDefault(); }
      duda.closest('.esn-formulario__dudas').classList.add('is-suave');
    });
  });
  plegar();
  estrecha.addEventListener('change', plegar);

  var hero = document.querySelector('.esn-tarjeta');
  if (!hero) { return; }

  // «Read this page in English» pulsa el botón de la barra (js/idiomas.js).
  var ingles = hero.querySelector('.esn-tarjeta__idioma');
  var selector = document.querySelector('.esn-idiomas [data-idioma="en"]');
  if (ingles && selector) {
    ingles.addEventListener('click', function () { selector.click(); });
    // Mientras traduce lo dice; al terminar se oculta (css/tarjeta.css).
    var idiomas = selector.closest('.esn-idiomas');
    var frase = ingles.textContent;
    new MutationObserver(function () {
      ingles.textContent = idiomas.hasAttribute('aria-busy') ? 'Translating…' : frase;
    }).observe(idiomas, {attributes: true, attributeFilter: ['aria-busy']});
  }
  var escena = hero.querySelector('.esn-tarjeta__escena');
  var carta = hero.querySelector('.esn-tarjeta__carta');
  var cara = hero.querySelector('.esn-tarjeta__cara');
  var quieto = window.matchMedia('(prefers-reduced-motion: reduce)');

  // El canto: láminas doradas apiladas, para que tenga grosor.
  for (var i = 8; i > 0; i--) {
    var canto = document.createElement('span');
    canto.className = 'esn-tarjeta__canto';
    canto.style.transform = 'translateZ(' + (-i) + 'px)';
    carta.insertBefore(canto, cara);
  }
  var dibujo = hero.querySelector('.esn-tarjeta__dibujo');
  function lamina(tipo, donde) {
    var d = document.createElement('span');
    d.className = 'esn-tarjeta__foil esn-tarjeta__foil--' + tipo;
    donde.appendChild(d);
    return d;
  }
  var nacar = lamina('nacar', dibujo);
  var estrellas = lamina('estrellas', dibujo).appendChild(document.createElement('i'));
  var luz = lamina('luz', cara);
  var brillo = lamina('brillo', cara);

  // Postura de reposo, y muelle sin rebote hacia la que toque.
  var REPOSO = {x: 7, y: -17};
  var meta = {x: REPOSO.x, y: REPOSO.y};
  var ahora = {x: 16, y: -46};
  var vel = {x: 0, y: 0};
  var RIGIDEZ = 60;
  var FRENO = 2 * Math.sqrt(RIGIDEZ);
  var antes = 0;
  var pedido = 0;

  function pintar() {
    var g = ahora.y;
    carta.style.transform = 'rotateX(' + ahora.x.toFixed(2) + 'deg) rotateY(' + g.toFixed(2) + 'deg) rotateZ(2deg)';
    var paso = (g * 1.1 + ahora.x * 0.7);
    nacar.style.transform = 'translateX(' + (paso * 0.45).toFixed(2) + '%)';
    estrellas.style.transform = 'translateX(' + (-paso * 0.8).toFixed(2) + '%)';
    luz.style.transform = 'translateX(' + (paso * 1.05).toFixed(2) + '%)';
    brillo.style.transform = 'translateX(' + (paso * 1.05 + 6).toFixed(2) + '%)';
  }
  function cuadro(t) {
    var dt = Math.min(0.032, antes ? (t - antes) / 1000 : 0.016);
    antes = t;
    var parado = true;
    ['x', 'y'].forEach(function (e) {
      vel[e] += ((meta[e] - ahora[e]) * RIGIDEZ - vel[e] * FRENO) * dt;
      ahora[e] += vel[e] * dt;
      if (Math.abs(vel[e]) > 0.02 || Math.abs(meta[e] - ahora[e]) > 0.02) { parado = false; }
    });
    pintar();
    pedido = parado ? 0 : window.requestAnimationFrame(cuadro);
    if (parado) { antes = 0; hero.classList.remove('is-moviendo'); }
  }
  function mover() {
    if (!pedido) {
      hero.classList.add('is-moviendo');
      pedido = window.requestAnimationFrame(cuadro);
    }
  }

  if (quieto.matches) { ahora.x = REPOSO.x; ahora.y = REPOSO.y; pintar(); return; }
  pintar();
  mover();

  // Ratón: mira hacia el cursor. Dedo: sigue al dedo en horizontal.
  hero.addEventListener('pointermove', function (e) {
    var r = escena.getBoundingClientRect();
    var px = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / (r.width * 0.75)));
    var py = Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / (r.height * 0.9)));
    if (e.pointerType !== 'mouse' && !escena.contains(e.target)) { return; }
    meta.y = px * 24;
    meta.x = -py * 15;
    mover();
  }, {passive: true});
  function soltar() { meta.x = REPOSO.x; meta.y = REPOSO.y + giro(); mover(); }
  hero.addEventListener('pointerleave', soltar);
  hero.addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse') { soltar(); } });
  hero.addEventListener('pointercancel', soltar);

  // En el móvil, además, gira un poco al bajar por la página.
  var tactil = window.matchMedia('(hover: none)').matches;
  function giro() { return tactil ? Math.min(1, window.scrollY / (hero.offsetHeight * 0.5)) * 34 : 0; }
  if (tactil) { window.addEventListener('scroll', function () { if (window.scrollY < hero.offsetHeight) { meta.y = REPOSO.y + giro(); mover(); } }, {passive: true}); }
})();
