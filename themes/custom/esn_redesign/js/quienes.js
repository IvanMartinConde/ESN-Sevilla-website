/**
 * @file
 * Quiénes somos: la foto de grupo se encoge y se pixela al bajar hasta ser una
 * tarjeta que acompaña a la lista, y la tarjeta enseña el retrato de quien está
 * a su altura (o bajo el ratón, o con el foco). El estilo está en
 * css/quienes.css. Con «reducir movimiento» la foto se queda quieta en su sitio.
 */
(function () {
  'use strict';
  var pagina = document.querySelector('.esn-quienes');
  var cuerpo = pagina && pagina.querySelector('.esn-quienes__cuerpo');
  var foto = cuerpo && cuerpo.querySelector('.esn-quienes__foto');
  var personas = cuerpo ? Array.prototype.slice.call(cuerpo.querySelectorAll('.esn-quienes__persona')) : [];
  if (!foto || !personas.length) { return; }

  var quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var crear = function (clase, padre) {
    var caja = document.createElement('div');
    caja.className = 'esn-quienes__' + clase;
    padre.appendChild(caja);
    return caja;
  };
  var riel = crear('riel', cuerpo);
  var pantalla = crear('pantalla', riel);
  var grupo = null;
  if (!quieto) {
    // La foto pasa a la tarjeta; su hueco se queda en la página.
    grupo = crear('grupo', pantalla);
    grupo.appendChild(foto.querySelector('img'));
    (foto.dataset.pasos || '').split(' ').filter(Boolean).forEach(function (src) {
      var paso = new Image();
      paso.alt = '';
      paso.src = src;
      grupo.appendChild(paso);
    });
  }
  var carta = crear('carta', pantalla);
  carta.setAttribute('aria-hidden', 'true');
  var retratos = personas.map(function (persona) {
    var retrato = new Image(512, 640);
    retrato.alt = '';
    retrato.dataset.src = persona.querySelector('img').src;
    carta.appendChild(retrato);
    return retrato;
  });
  pagina.classList.add('is-viva');

  var activa = -1;
  var elegida = -1; // la del ratón o la del foco, hasta que se vuelve a mover la página
  var medidas = {};
  var pendiente = false;

  function medir() {
    if (quieto) { riel.style.top = foto.offsetHeight + 24 + 'px'; }
    var base = cuerpo.getBoundingClientRect().top;
    medidas = {
      ancho: foto.offsetWidth,
      alto: foto.offsetHeight,
      x: carta.offsetLeft,
      w: carta.offsetWidth,
      h: carta.offsetHeight,
      filas: personas.map(function (persona) {
        var r = persona.getBoundingClientRect();
        return r.top - base + r.height / 2;
      })
    };
    if (grupo) {
      grupo.style.width = medidas.ancho + 'px';
      grupo.style.height = medidas.alto + 'px';
    }
    pintar();
  }

  // Las fotos se piden al acercarse: la de n y las cinco de cada lado.
  function cargar(n) {
    retratos.slice(Math.max(0, n - 5), n + 6).forEach(function (retrato) {
      if (!retrato.src) { retrato.src = retrato.dataset.src; }
    });
  }

  function poner(n) {
    if (n === activa) { return; }
    cargar(n);
    retratos.forEach(function (retrato, i) {
      retrato.classList.toggle('is-antes', n > -1 && i === activa); // sin nadie, se ve la foto
      retrato.classList.toggle('is-ahora', i === n);
    });
    if (personas[activa]) { personas[activa].classList.remove('is-activa'); }
    if (personas[n]) { personas[n].classList.add('is-activa'); }
    activa = n;
  }

  // La foto va de su sitio (p = 0) al de la tarjeta (p = 1). El borde de abajo
  // sube al ritmo de la página, así que nunca tapa la lista.
  function encoger(p) {
    var m = medidas;
    var w = m.ancho + (m.w - m.ancho) * p;
    var h = m.alto + (m.h - m.alto) * p;
    var escala = Math.max(w / m.ancho, h / m.alto);
    var dx = (m.ancho - w / escala) / 2;
    var dy = (m.alto - h / escala) * 0.64;
    grupo.style.transform = 'translate(' + (m.x * p - dx * escala) + 'px,' + (-dy * escala) + 'px) scale(' + escala + ')';
    grupo.style.clipPath = 'inset(' + dy + 'px ' + dx + 'px ' + (m.alto - h / escala - dy) + 'px ' + dx + 'px)';
    grupo.dataset.paso = p < 0.3 ? 0 : p < 0.6 ? 1 : p < 0.9 ? 2 : 3;
  }

  function pintar() {
    pendiente = false;
    var m = medidas;
    var bajado = pantalla.getBoundingClientRect().top - cuerpo.getBoundingClientRect().top;
    var p = 1;
    if (grupo) {
      p = Math.max(0, Math.min(1, bajado / Math.max(1, m.alto - m.h)));
      encoger(p);
    }
    if (bajado > 0) { cargar(activa); } // las primeras, mientras la foto se encoge
    carta.classList.toggle('is-cerrada', p === 1);
    if (elegida > -1 && p === 1) { return poner(elegida); }
    var centro = bajado + m.h / 2;
    var n = -1;
    if (p === 1 && (quieto || m.filas[0] - centro < m.h / 2)) {
      var cerca = Infinity;
      m.filas.forEach(function (y, i) {
        var d = Math.abs(y - centro);
        if (d < cerca) { cerca = d; n = i; }
      });
    }
    poner(n);
  }

  function pedir() {
    if (!pendiente) {
      pendiente = true;
      window.requestAnimationFrame(pintar);
    }
  }

  function deFoco() {
    var foco = document.activeElement;
    var fila = foco && foco.matches(':focus-visible') && foco.closest('.esn-quienes__persona');
    if (!fila) { return -1; }
    var r = fila.getBoundingClientRect(); // si ya no se ve, manda otra vez la tarjeta
    return r.bottom > 0 && r.top < window.innerHeight ? personas.indexOf(fila) : -1;
  }

  window.addEventListener('scroll', function () {
    elegida = deFoco();
    pedir();
  }, {passive: true});

  // Al bajar con el ratón quieto manda la tarjeta: solo cuenta si se mueve.
  var x, y;
  cuerpo.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse' || (e.screenX === x && e.screenY === y)) { return; }
    var primera = x === undefined;
    x = e.screenX;
    y = e.screenY;
    var fila = e.target.closest('.esn-quienes__persona');
    if (fila && !primera) {
      elegida = personas.indexOf(fila);
      pedir();
    }
  });
  cuerpo.addEventListener('pointerleave', function () { elegida = deFoco(); pedir(); });
  cuerpo.addEventListener('focusin', function () { elegida = deFoco(); pedir(); });

  medir();
  window.addEventListener('resize', medir);
  window.addEventListener('load', medir);
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(medir); }
})();
