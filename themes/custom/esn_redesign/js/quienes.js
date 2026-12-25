/**
 * @file
 * Quiénes somos: la foto de grupo se encoge y se pixela al bajar hasta ser una
 * tarjeta que acompaña a la lista, y la tarjeta enseña el retrato de quien está
 * a su altura (o bajo el ratón, o con el foco). Entre medias sale «Choose your
 * fighter» con todas las caras alrededor, como al elegir personaje: la tarjeta va
 * pasando algunas, y pulsar una lleva a su fila. El estilo está en
 * css/quienes.css. Con «reducir movimiento» la foto se queda quieta en su sitio.
 */
(function () {
  'use strict';
  var pagina = document.querySelector('.esn-quienes');
  var cuerpo = pagina && pagina.querySelector('.esn-quienes__cuerpo');
  var foto = cuerpo && cuerpo.querySelector('.esn-quienes__foto');
  var escena = cuerpo && cuerpo.querySelector('.esn-quienes__escena');
  var lema = escena && escena.querySelector('.esn-quienes__lema');
  var personas = cuerpo ? Array.prototype.slice.call(cuerpo.querySelectorAll('.esn-quienes__persona')) : [];
  if (!foto || !lema || !personas.length) { return; }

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
    retrato.decoding = 'async';
    retrato.dataset.src = persona.querySelector('img').src;
    carta.appendChild(retrato);
    return retrato;
  });
  pagina.classList.add('is-viva');
  pagina.classList.toggle('is-quieta', quieto);
  // Las caras que pasan bajo el rótulo, salteadas; acaba en la primera persona.
  var sorteo = [12, 25, 5, 31, 18, 36, 9, 22].filter(function (i) { return i < retratos.length; }).concat(0);

  var activa = -1;
  var marcada = -1;
  var elegida = -1; // la del ratón o la del foco, hasta que se vuelve a mover la página
  var medidas = {};
  var pendiente = false;

  function medir() {
    if (quieto) { riel.style.top = escena.offsetTop + escena.offsetHeight + 24 + 'px'; }
    var base = cuerpo.getBoundingClientRect().top;
    // Lo que hay que mover tarjeta y caras, juntas, para que queden en el centro.
    var centro = 0;
    if (parrilla) {
      var izquierda = Math.min(parrilla.offsetLeft, carta.offsetLeft);
      var derecha = Math.max(parrilla.offsetLeft + parrilla.offsetWidth, carta.offsetLeft + carta.offsetWidth);
      centro = Math.round((cuerpo.offsetWidth - izquierda - derecha) / 2);
      pagina.style.setProperty('--centro', centro + 'px');
    }
    medidas = {
      ancho: foto.offsetWidth,
      alto: foto.offsetHeight,
      x: carta.offsetLeft + centro,
      w: carta.offsetWidth,
      h: carta.offsetHeight,
      lema: lema.offsetHeight,
      pausa: parseFloat(getComputedStyle(escena, '::after').height), // lo que se queda quieto el rótulo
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
    for (var i = Math.max(0, n - 5); i < Math.min(retratos.length, n + 6); i++) { pedirFoto(i); }
  }

  // Las caras de la parrilla y las primeras fotos: en cuanto la página descansa o,
  // si se baja antes, al empezar a encogerse la foto.
  var preparada = false;
  function preparar() {
    if (preparada) { return; }
    preparada = true;
    cargar(0);
    if (!grupo) { return; }
    sorteo.forEach(pedirFoto);
    casillas.forEach(function (c) {
      if (c.firstChild.dataset) { c.firstChild.src = c.firstChild.dataset.src; }
    });
  }

  function pedirFoto(i) {
    if (!retratos[i].src) { retratos[i].src = retratos[i].dataset.src; }
  }

  // La parrilla es para el ratón y el dedo: con teclado o lector ya está la lista.
  var casillas = [];
  var parrilla = null;
  var senalada = -1;
  var senaladaAntes = -1;
  function montarParrilla() {
    parrilla = crear('parrilla', pantalla);
    parrilla.setAttribute('aria-hidden', 'true');
    retratos.concat(null).forEach(function (retrato, i) {
      var casilla = crear('casilla', parrilla);
      casilla.style.setProperty('--i', i);
      casillas.push(casilla);
      if (!retrato) { casilla.textContent = '?'; return; }
      var cara = new Image(128, 160);
      cara.alt = '';
      cara.decoding = 'async';
      // Sin foto pequeña en «mini», sirve la grande.
      cara.onerror = function () { cara.onerror = null; cara.src = retrato.dataset.src; };
      cara.dataset.src = retrato.dataset.src.replace('/quienes/', '/quienes/mini/');
      casilla.appendChild(cara);
    });
    parrilla.addEventListener('pointerover', function (e) {
      if (e.pointerType !== 'mouse') { return; }
      senalada = casillas.indexOf(e.target.closest('.esn-quienes__casilla'));
      if (!retratos[senalada]) { senalada = -1; }
      pedir();
    });
    parrilla.addEventListener('pointerleave', function () { senalada = -1; pedir(); });
    parrilla.addEventListener('click', function (e) {
      var i = casillas.indexOf(e.target.closest('.esn-quienes__casilla'));
      if (i < 0) { return; }
      if (!retratos[i]) { i = Math.floor(Math.random() * retratos.length); }
      var r = personas[i].getBoundingClientRect();
      var c = carta.getBoundingClientRect();
      window.scrollBy({top: r.top + r.height / 2 - c.top - c.height / 2, behavior: 'instant'});
    });
  }
  if (grupo) { montarParrilla(); }

  function ensenarParrilla(si) {
    if (si === parrilla.classList.contains('is-dentro') && (!si || senaladaAntes === activa)) { return; }
    senaladaAntes = activa;
    parrilla.classList.toggle('is-dentro', si);
    casillas.forEach(function (c, i) { c.classList.toggle('is-elegida', si && i === activa); });
  }

  // n: la foto de la tarjeta. fila: la persona marcada en la lista (en el sorteo, ninguna).
  function poner(n, fila) {
    if (n !== activa) {
      cargar(n);
      retratos.forEach(function (retrato, i) {
        retrato.classList.toggle('is-antes', n > -1 && i === activa); // sin nadie, se ve la foto
        retrato.classList.toggle('is-ahora', i === n);
      });
      activa = n;
    }
    if (fila !== marcada) {
      if (personas[marcada]) { personas[marcada].classList.remove('is-activa'); }
      if (personas[fila]) { personas[fila].classList.add('is-activa'); }
      marcada = fila;
    }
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
    if (bajado > 0) { preparar(); }
    carta.classList.toggle('is-cerrada', p === 1);
    if (grupo) {
      var q = (bajado - m.alto + m.h) / m.pausa; // de 0 a 1 mientras el rótulo está quieto
      lema.classList.toggle('is-dentro', q < 0.94 && lema.getBoundingClientRect().top + m.lema * 0.6 < window.innerHeight);
      carta.classList.toggle('is-centrada', q < 0.94);
      grupo.style.opacity = q < 0.94 ? '' : 0; // se queda en el centro: sin tarjeta encima se vería
      if (q < 0.94) {
        var cara = q < 0.2 ? -1 : sorteo[Math.min(sorteo.length - 1, Math.floor((q - 0.2) / 0.7 * sorteo.length))];
        poner(p < 1 ? -1 : senalada > -1 ? senalada : cara, -1);
        return ensenarParrilla(p === 1);
      }
      ensenarParrilla(false);
      senalada = -1;
    }
    if (elegida > -1 && p === 1) { return poner(elegida, elegida); }
    var centro = bajado + m.h / 2;
    var n = 0;
    var cerca = Infinity;
    m.filas.forEach(function (y, i) {
      var d = Math.abs(y - centro);
      if (d < cerca) { cerca = d; n = i; }
    });
    poner(n, n);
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
  window.addEventListener('load', function () {
    medir();
    if (window.requestIdleCallback) { window.requestIdleCallback(preparar, {timeout: 3000}); }
  });
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(medir); }
})();
