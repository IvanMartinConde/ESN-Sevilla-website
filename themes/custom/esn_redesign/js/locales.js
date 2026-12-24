/**
 * @file
 * Descuentos (views-view--partners-*.html.twig): el botón de copiar el código y,
 * en los locales, la maqueta: al pulsar un punto, o «Ver en el mapa» en la lista,
 * sale su ficha. Sin JavaScript, cada punto lleva a la página de su descuento.
 */
(function () {
  'use strict';

  // Copiar el código de un descuento. Sin permiso para el portapapeles (o sin
  // https) se copia a la antigua, con una caja de texto escondida.
  var aviso = document.querySelector('[data-copiado]');
  var reloj;

  function copiarAntiguo(texto, boton) {
    var caja = document.createElement('textarea');
    caja.value = texto;
    caja.readOnly = true;
    caja.style.cssText = 'position:fixed;top:0;opacity:0';
    document.body.append(caja);
    caja.select();
    var bien = document.execCommand('copy');
    caja.remove();
    boton.focus({ preventScroll: true });
    return bien ? Promise.resolve() : Promise.reject();
  }

  document.querySelectorAll('.esn-locales__copiar').forEach(function (boton) {
    boton.addEventListener('click', function () {
      var codigo = boton.dataset.codigo;
      var copia = navigator.clipboard ? navigator.clipboard.writeText(codigo) : Promise.reject();
      copia.catch(function () { return copiarAntiguo(codigo, boton); }).then(function () {
        document.querySelectorAll('.is-copiado').forEach(function (b) { b.classList.remove('is-copiado'); });
        boton.classList.add('is-copiado');
        aviso.textContent = 'Código ' + codigo + ' copiado';
        clearTimeout(reloj);
        reloj = setTimeout(function () {
          boton.classList.remove('is-copiado');
          aviso.textContent = '';
        }, 2000);
      }, function () {});
    });
  });

  var mapa = document.querySelector('.esn-locales__mapa');
  if (!mapa) { return; }

  var puntos = Array.prototype.slice.call(mapa.querySelectorAll('.esn-locales__punto'));
  var fichas = mapa.querySelector('.esn-locales__fichas');
  var elegido = mapa.querySelector('.esn-locales__punto.is-elegido');

  function chocan(a, b) {
    return a.left < b.right + 3 && b.left < a.right + 3 && a.top < b.bottom + 3 && b.top < a.bottom + 3;
  }

  // Mueve el globo de un punto lo justo para no tapar a los que ya están.
  function colocar(punto, puestos) {
    punto.style.removeProperty('--alza');
    var base = parseFloat(getComputedStyle(punto).getPropertyValue('--alza'));
    var caja = punto.querySelector('.esn-locales__globo').getBoundingClientRect();
    var sube = 0;
    var libre = function () {
      var c = { left: caja.left, right: caja.right, top: caja.top - sube, bottom: caja.bottom - sube };
      return puestos.some(function (p) { return chocan(c, p); }) ? null : c;
    };
    var sitio = libre();
    // A veces basta con bajarlo un poco; si no, se va subiendo.
    for (var baja = 3; !sitio && baja < base; baja += 3) {
      sube = -baja;
      sitio = libre();
    }
    for (var alza = 3; !sitio && alza < 90; alza += 3) {
      sube = alza;
      sitio = libre();
    }
    if (sube && sitio) { punto.style.setProperty('--alza', (base + sube) + 'px'); }
    return sitio || caja;
  }

  // Primero los de delante (más abajo en el dibujo), que suben menos; el
  // elegido, que es más ancho porque lleva el nombre, el último.
  function repartir() {
    var puestos = [];
    puntos.slice().sort(function (a, b) {
      if (a === elegido || b === elegido) { return a === elegido ? 1 : -1; }
      return b.getBoundingClientRect().top - a.getBoundingClientRect().top;
    }).forEach(function (punto) { puestos.push(colocar(punto, puestos)); });
  }

  function elegir(punto) {
    if (punto === elegido) { return; }
    puntos.forEach(function (p) {
      var es = p === punto;
      p.classList.toggle('is-elegido', es);
      p.setAttribute('aria-pressed', es);
      document.getElementById(p.dataset.ficha).hidden = !es;
    });
    elegido = punto;
    fichas.classList.add('is-cambiando');
    repartir();
  }

  puntos.forEach(function (punto) {
    punto.setAttribute('role', 'button');
    punto.setAttribute('aria-pressed', punto === elegido);
    punto.setAttribute('aria-controls', punto.dataset.ficha);
    punto.addEventListener('click', function (e) {
      // Con Ctrl, Mayús… se abre la página del descuento aparte.
      if (e.ctrlKey || e.metaKey || e.shiftKey) { return; }
      e.preventDefault();
      elegir(punto);
    });
    punto.addEventListener('keydown', function (e) {
      if (e.key === ' ') {
        e.preventDefault();
        elegir(punto);
      }
    });
  });

  document.querySelectorAll('.esn-locales__ver').forEach(function (ver) {
    ver.addEventListener('click', function (e) {
      var punto = puntos.find(function (p) { return p.dataset.ficha === ver.dataset.ficha; });
      if (!punto) { return; }
      e.preventDefault();
      elegir(punto);
      var quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
      mapa.scrollIntoView({ behavior: quieto ? 'auto' : 'smooth', block: 'start' });
      punto.focus({ preventScroll: true });
    });
  });

  repartir();
  var ancho = innerWidth;
  addEventListener('resize', function () {
    if (innerWidth !== ancho) {
      ancho = innerWidth;
      repartir();
    }
  });
  if (document.fonts) { document.fonts.ready.then(repartir); }
})();
