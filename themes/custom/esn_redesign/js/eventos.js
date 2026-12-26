/**
 * @file
 * Página de Eventos (views-view--eventos-esn.html.twig): los días que quedan
 * para el próximo, las fotos de otros años, la lista de espera, los avisos y lo
 * que cambia con el día. En los próximos eventos de la portada
 * (block--destacadodelmes.html.twig), los días, la lista de espera y los avisos.
 *
 * La página puede venir de la caché de Drupal de hace días: por eso lo que
 * depende de la fecha se ajusta aquí (cada entrada lleva en milisegundos cuándo
 * empieza y cuándo acaba).
 */
(function () {
  'use strict';
  var pagina = document.querySelector('.esn-eventos');
  var portada = document.querySelector('.esn-destacado');
  if (!pagina && !portada) { return; }

  var DIA = 24 * 60 * 60 * 1000;
  var BASE = 'themes/custom/esn_redesign/images/viajes/galeria/';
  var ahora = Date.now();

  // Los días se cuentan por fechas de Sevilla, no por horas.
  function diaDeSevilla(ms) {
    var p = {};
    new Intl.DateTimeFormat('en', {timeZone: 'Europe/Madrid', year: 'numeric', month: 'numeric', day: 'numeric'})
      .formatToParts(ms).forEach(function (t) { p[t.type] = Number(t.value); });
    return Date.UTC(p.year, p.month - 1, p.day);
  }
  var hoy = diaDeSevilla(ahora);

  function loQueQueda(inicio) {
    var dias = Math.round((diaDeSevilla(Number(inicio)) - hoy) / DIA);
    return dias > 1 ? 'Quedan ' + dias + ' días' : dias === 1 ? '¡Es mañana!' : dias === 0 ? '¡Es hoy!' : 'Ya en marcha';
  }

  // El día de la salida ya no hay «Entradas próximamente», y al día siguiente se
  // cierran la lista de espera y los avisos.
  function ponerAlDia(evento, clase) {
    var dia = diaDeSevilla(Number(evento.dataset.inicio));
    var estado = evento.querySelector(clase + '__estado--venta');
    if (estado && dia <= hoy) { estado.remove(); }
    var apuntarse = evento.querySelector(clase + '__boton--apuntarse');
    if (apuntarse && dia < hoy) { apuntarse.remove(); }
  }

  if (portada) {
    portada.querySelectorAll('.esn-entrada').forEach(function (entrada) {
      var quedan = entrada.querySelector('.esn-entrada__quedan');
      if (quedan) {
        quedan.textContent = loQueQueda(entrada.dataset.inicio);
        quedan.hidden = false;
      }
      ponerAlDia(entrada, '.esn-entrada');
    });
  }

  // Devuelve el próximo, o nada si no queda ninguno.
  function ordenarPagina() {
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
      return null;
    }

    var quedan = proximo.querySelector('.esn-viaje__quedan');
    if (quedan) {
      quedan.textContent = loQueQueda(proximo.dataset.inicio);
      quedan.hidden = false;
    }

    pagina.querySelectorAll('.esn-viaje').forEach(function (viaje) {
      ponerAlDia(viaje, '.esn-viaje');
      // Si la foto no carga, se ve el azulejo de debajo.
      var foto = viaje.querySelector('img');
      if (foto) {
        foto.addEventListener('error', function () { foto.remove(); });
        if (foto.complete && foto.currentSrc && !foto.naturalWidth) { foto.remove(); }
      }
    });
    return proximo;
  }

  var proximo = pagina && ordenarPagina();
  if (pagina && !proximo) { return; }

  if (pagina) {
    // Las mismas galerías de la portada (js/viajes.js).
    var abrirGaleria = null;
    pagina.addEventListener('click', function (evento) {
      var boton = evento.target.closest('.esn-viaje__fotos');
      if (!boton || !window.esnCrearGaleria) { return; }
      abrirGaleria = abrirGaleria || window.esnCrearGaleria(BASE);
      abrirGaleria(boton.dataset.galeria, boton.dataset.nombre);
    });
  }

  // Lista de espera y «Quiero que me avisen»: son otras páginas (módulo
  // esn_viajes) que aquí se abren en una ventana. Si algo falla, el enlace lleva
  // a la página.
  var ventana = null;
  var pedida = 0;

  function pedir(url, opciones) {
    return fetch(url, opciones).then(function (respuesta) {
      if (!respuesta.ok) { throw new Error(respuesta.status); }
      return respuesta.text();
    }).then(function (html) {
      var otra = new DOMParser().parseFromString(html, 'text/html');
      var formulario = otra.querySelector('.esn-lista-espera');
      if (!formulario) { throw new Error('sin formulario'); }
      // Los errores los pinta la página, fuera del formulario.
      var aviso = otra.querySelector('.messages--error');
      if (aviso && formulario.querySelector('[name="correo"]')) {
        var error = otra.createElement('div');
        error.className = 'esn-lista-espera__error';
        error.setAttribute('role', 'alert');
        aviso.querySelectorAll('h2').forEach(function (titulo) { titulo.remove(); });
        var textos = aviso.querySelectorAll('li');
        (textos.length ? textos : [aviso]).forEach(function (texto) {
          var linea = otra.createElement('p');
          linea.textContent = texto.textContent.trim();
          error.append(linea);
        });
        formulario.querySelector('.esn-lista-espera__texto').after(error);
      }
      return document.importNode(formulario, true);
    });
  }

  // Hace el cambio y lleva la ventana de la altura que tenía a la nueva, para
  // que no salte. El cambio devuelve lo que aparece.
  var CURVA = 'cubic-bezier(0.23, 1, 0.32, 1)';
  var estirar = null;

  function cambiar(cambio) {
    var antes = ventana.offsetHeight;
    if (estirar) { estirar.cancel(); }
    var nuevo = cambio();
    if (!ventana.animate) { return; }
    nuevo.animate({opacity: [0, 1]}, {duration: 180, easing: CURVA});
    var despues = ventana.offsetHeight;
    if (antes === despues || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { return; }
    ventana.classList.add('is-cambiando');
    var esta = estirar = ventana.animate({height: [antes + 'px', despues + 'px']}, {duration: 320, easing: 'cubic-bezier(0.32, 0.72, 0, 1)'});
    esta.onfinish = esta.oncancel = function () {
      if (estirar === esta) {
        estirar = null;
        ventana.classList.remove('is-cambiando');
      }
    };
  }

  function pintar(formulario) {
    cambiar(function () {
      colocar(formulario);
      // Si hay un error, lo demás ya estaba: solo aparece el aviso.
      return formulario.querySelector('.esn-lista-espera__error') || formulario;
    });
  }

  // foco: en el primer dato, en el primer error o en el mensaje final.
  function colocar(formulario) {
    ventana.replaceChildren(formulario);
    formulario.querySelector('.esn-lista-espera__volver').textContent = 'Cerrar';
    formulario.querySelectorAll('a[target="_blank"]').forEach(function (a) {
      if (window.esnAvisarPestana) { window.esnAvisarPestana(a); }
    });
    var foco = formulario.querySelector('input.error') || formulario.querySelector('[name="nombre"]') || formulario.querySelector('[name="correo"]');
    if (!foco) {
      foco = formulario.querySelector('.esn-lista-espera__titulo');
      foco.tabIndex = -1;
    }
    foco.focus();
  }

  function crearVentana() {
    ventana = document.createElement('dialog');
    ventana.className = 'esn-ventana';
    ventana.setAttribute('aria-labelledby', 'esn-lista-espera-titulo');
    document.body.appendChild(ventana);

    ventana.addEventListener('click', function (evento) {
      if (evento.target.closest('.esn-lista-espera__volver')) {
        evento.preventDefault();
        ventana.close();
      }
    });
    ventana.addEventListener('submit', function (evento) {
      evento.preventDefault();
      var formulario = evento.target;
      var boton = formulario.querySelector('.form-submit');
      if (boton.getAttribute('aria-disabled') === 'true') { return; }
      var turno = pedida;
      var datos = new FormData(formulario);
      datos.append(boton.name, boton.value);
      boton.setAttribute('aria-disabled', 'true');
      var texto = boton.value;
      boton.value = 'Un momento…';
      pedir(formulario.action, {method: 'POST', body: datos}).then(function (nuevo) {
        if (turno === pedida) { pintar(nuevo); }
      }).catch(function () {
        var error = formulario.querySelector('.esn-lista-espera__error') || document.createElement('p');
        error.className = 'esn-lista-espera__error';
        error.setAttribute('role', 'alert');
        error.textContent = 'No se ha podido enviar. Inténtalo otra vez.';
        cambiar(function () {
          formulario.querySelector('.form-actions').before(error);
          return error;
        });
        boton.removeAttribute('aria-disabled');
        boton.value = texto;
      });
    });
  }

  (pagina || portada).addEventListener('click', function (evento) {
    var enlace = evento.target.closest('.esn-viaje__boton--apuntarse, .esn-entrada__boton--apuntarse');
    if (!enlace || !window.HTMLDialogElement || evento.ctrlKey || evento.metaKey || evento.shiftKey) { return; }
    evento.preventDefault();
    if (!ventana) { crearVentana(); }
    var turno = ++pedida;
    var espera = document.createElement('div');
    espera.className = 'esn-lista-espera';
    espera.innerHTML = '<h1 class="esn-lista-espera__titulo" id="esn-lista-espera-titulo" tabindex="-1"></h1><p class="esn-lista-espera__texto" role="status">Un momento…</p>';
    espera.firstChild.textContent = enlace.firstChild.textContent;
    ventana.replaceChildren(espera);
    ventana.showModal();
    pedir(enlace.href).then(function (formulario) {
      if (turno === pedida && ventana.open) { pintar(formulario); }
    }).catch(function () {
      if (turno === pedida && ventana.open) { location.href = enlace.href; }
    });
  });

  // Desde la portada se llega a un evento concreto (#evento-123): si ha subido
  // al hueco grande, el navegador ya había saltado a otro sitio.
  if (proximo && location.hash === '#' + proximo.id) { proximo.scrollIntoView(); }
})();
