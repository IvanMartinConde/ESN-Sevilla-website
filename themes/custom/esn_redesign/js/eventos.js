/**
 * @file
 * Página de Eventos (views-view--eventos-esn.html.twig): los días que quedan
 * para el próximo, las fotos de otros años y lo que cambia con el día.
 *
 * La página puede venir de la caché de Drupal de hace días: por eso lo que
 * depende de la fecha se ajusta aquí (cada entrada lleva en milisegundos cuándo
 * empieza y cuándo acaba).
 */
(function () {
  'use strict';
  var pagina = document.querySelector('.esn-eventos');
  if (!pagina) { return; }

  var DIA = 24 * 60 * 60 * 1000;
  var BASE = 'themes/custom/esn_redesign/images/viajes/galeria/';
  var ahora = Date.now();
  var hueco = pagina.querySelector('.esn-eventos__proximo');

  // Los pasados se quitan, y el primero que quede sube al hueco grande.
  pagina.querySelectorAll('.esn-viaje').forEach(function (viaje) {
    if (Number(viaje.dataset.fin) <= ahora) { viaje.remove(); }
  });
  var proximo = pagina.querySelector('.esn-viaje');
  if (proximo && proximo.parentNode !== hueco) {
    proximo.classList.add('esn-viaje--proximo');
    hueco.appendChild(proximo);
  }
  pagina.querySelectorAll('.esn-eventos__mes').forEach(function (mes) {
    if (!mes.querySelector('.esn-viaje')) { mes.remove(); }
  });
  if (!proximo) {
    hueco.remove();
    pagina.querySelector('.esn-eventos__vacio').hidden = false;
    return;
  }

  // Los días se cuentan por fechas de Sevilla, no por horas.
  function diaDeSevilla(ms) {
    var p = {};
    new Intl.DateTimeFormat('en', {timeZone: 'Europe/Madrid', year: 'numeric', month: 'numeric', day: 'numeric'})
      .formatToParts(ms).forEach(function (t) { p[t.type] = Number(t.value); });
    return Date.UTC(p.year, p.month - 1, p.day);
  }
  var hoy = diaDeSevilla(ahora);
  var quedan = proximo.querySelector('.esn-viaje__quedan');
  if (quedan) {
    var dias = Math.round((diaDeSevilla(Number(proximo.dataset.inicio)) - hoy) / DIA);
    quedan.textContent = dias > 1 ? 'Quedan ' + dias + ' días' : dias === 1 ? '¡Es mañana!' : dias === 0 ? '¡Es hoy!' : 'Ya en marcha';
    quedan.hidden = false;
  }

  pagina.querySelectorAll('.esn-viaje').forEach(function (viaje) {
    var estado = viaje.querySelector('.esn-viaje__estado--venta');
    if (estado && diaDeSevilla(Number(viaje.dataset.inicio)) <= hoy) {
      estado.remove(); // ya es el día
    }
    // Si la foto no carga, se ve el azulejo de debajo.
    var foto = viaje.querySelector('img');
    if (foto) {
      foto.addEventListener('error', function () { foto.remove(); });
      if (foto.complete && foto.currentSrc && !foto.naturalWidth) { foto.remove(); }
    }
  });

  // Las mismas galerías de la portada (js/viajes.js).
  var abrirGaleria = null;
  pagina.addEventListener('click', function (evento) {
    var boton = evento.target.closest('.esn-viaje__fotos');
    if (!boton || !window.esnCrearGaleria) { return; }
    abrirGaleria = abrirGaleria || window.esnCrearGaleria(BASE);
    abrirGaleria(boton.dataset.galeria, boton.dataset.nombre);
  });

  // Desde la portada se llega a un evento concreto (#evento-123): si ha subido
  // al hueco grande, el navegador ya había saltado a otro sitio.
  if (location.hash === '#' + proximo.id) { proximo.scrollIntoView(); }
})();
