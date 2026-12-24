/**
 * @file
 * «Viaja con ESN Sevilla» (portada): acordeón de fotos y galería de cada viaje.
 *
 * El acordeón es el bloque bloques/viajes.html. Las fotos de cada galería,
 * agrupadas por fecha, salen de images/viajes/galeria/galeria.json. La misma
 * galería la usa js/sitios.js para los botones escondidos en los dibujos.
 */

(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var ICONOS = {
    cerrar: 'M6 6l12 12M18 6L6 18',
    anterior: 'M15 5l-7 7 7 7',
    siguiente: 'M9 5l7 7-7 7'
  };

  function crear(etiqueta, clase, texto) {
    var el = document.createElement(etiqueta);
    if (clase) {
      el.className = clase;
    }
    if (texto) {
      el.textContent = texto;
    }
    return el;
  }

  function control(icono, texto, clase) {
    var boton = crear('button', 'esn-galeria__control' + (clase ? ' ' + clase : ''));
    boton.type = 'button';
    boton.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + ICONOS[icono] + '"/></svg>';
    boton.appendChild(crear('span', clase ? 'visually-hidden' : '', texto));
    return boton;
  }

  function enlace(url, texto) {
    var a = crear('a', '', texto);
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    if (window.esnAvisarPestana) {
      window.esnAvisarPestana(a);
    }
    return a;
  }

  // Autor y licencia de una foto que no es de ESN, con sus enlaces.
  function ponerCredito(donde, credito) {
    donde.append(enlace(credito.fuente, credito.autor), ', ', enlace(credito.urlLicencia, credito.licencia));
  }

  var galerias = 0;

  /**
   * La galería a pantalla completa. Se crea una vez y se rellena con el viaje
   * que se abre. En galeria.json cada foto es [archivo, ancho, alto] y, si hace
   * falta, un cuarto dato con {alt, autor, licencia, fuente, urlLicencia}.
   */
  function crearGaleria(base) {
    var dialogo = crear('dialog', 'esn-galeria');
    var fotos = crear('div', 'esn-galeria__fotos');
    var cabecera = crear('div', 'esn-galeria__cabecera');
    var titulo = crear('h2', 'esn-galeria__titulo');
    var cerrar = control('cerrar', 'Cerrar');
    var contenido = crear('div', 'esn-galeria__contenido');
    var visor = crear('div', 'esn-galeria__visor');
    var barra = crear('div', 'esn-galeria__barra');
    var volver = control('anterior', 'Todas las fotos');
    var cuenta = crear('p', 'esn-galeria__cuenta');
    var tira = crear('div', 'esn-galeria__tira');
    var credito = crear('p', 'esn-galeria__credito');
    var anterior = control('anterior', 'Foto anterior', 'esn-galeria__control--lado esn-galeria__control--anterior');
    var siguiente = control('siguiente', 'Foto siguiente', 'esn-galeria__control--lado esn-galeria__control--siguiente');
    var datos = null;
    var miniaturas = [];
    var laminas = [];
    var creditos = [];
    var actual = 0;
    var pedido = 0;

    titulo.id = 'esn-galeria-titulo-' + (++galerias);
    dialogo.setAttribute('aria-labelledby', titulo.id);
    cuenta.setAttribute('aria-live', 'polite');
    visor.hidden = true;
    cabecera.append(titulo, cerrar);
    fotos.append(cabecera, contenido);
    barra.append(volver, cuenta);
    visor.append(barra, tira, credito, anterior, siguiente);
    dialogo.append(fotos, visor);
    document.body.appendChild(dialogo);

    function cargar(i) {
      var img = laminas[i] && laminas[i].firstChild;
      if (img && !img.src) {
        img.src = img.getAttribute('data-src');
      }
    }

    function marcar(i) {
      actual = i;
      [i, i + 1, i - 1].forEach(cargar);
      cuenta.textContent = (i + 1) + ' de ' + laminas.length;
      anterior.disabled = i === 0;
      siguiente.disabled = i === laminas.length - 1;
      credito.textContent = '';
      if (creditos[i]) {
        credito.append('Foto reducida de ');
        ponerCredito(credito, creditos[i]);
      }
    }

    function irA(i, deGolpe) {
      if (i < 0 || i >= laminas.length) {
        return;
      }
      marcar(i);
      tira.scrollTo({
        left: i * tira.clientWidth,
        behavior: deGolpe || reduceMotion.matches ? 'instant' : 'smooth'
      });
    }

    // La foto en grande crece un poco al abrirse y se desvanece al volver.
    var CURVA = 'cubic-bezier(0.23, 1, 0.32, 1)';
    var salida = null;

    function verFoto(i) {
      esconderVisor(); // por si la anterior aún se estaba yendo
      visor.hidden = false;
      if (!reduceMotion.matches) {
        visor.animate({opacity: [0, 1]}, {duration: 200, easing: CURVA});
        tira.animate({transform: ['scale(0.97)', 'none']}, {duration: 200, easing: CURVA});
      }
      fotos.inert = true;
      irA(i, true);
      volver.focus();
    }

    function esconderVisor() {
      if (salida) {
        salida.cancel();
        salida = null;
      }
      visor.inert = false;
      visor.hidden = true;
    }

    function verTodas(suave) {
      if (suave === true && !reduceMotion.matches) {
        visor.inert = true; // mientras se va, ya no se puede pulsar
        salida = visor.animate({opacity: [1, 0]}, {duration: 150, easing: CURVA, fill: 'forwards'});
        salida.onfinish = esconderVisor;
      }
      else {
        esconderVisor();
      }
      fotos.inert = false;
      if (miniaturas[actual]) {
        miniaturas[actual].focus();
      }
    }

    function pintar(viaje, clave) {
      var total = viaje.fechas.reduce(function (n, grupo) {
        return n + grupo.fotos.length;
      }, 0);
      viaje.fechas.forEach(function (grupo) {
        var seccion = crear('section', 'esn-galeria__grupo');
        var rejilla = crear('div', 'esn-galeria__rejilla');
        seccion.append(crear('h3', 'esn-galeria__fecha', grupo.fecha), rejilla);
        var ajenas = [];
        grupo.fotos.forEach(function (foto) {
          var extra = foto[3] || {};
          var i = miniaturas.length;
          var ruta = base + clave + '/' + foto[0];
          var alt = extra.alt || viaje.nombre + ', ' + grupo.fecha.toLowerCase() + ', foto ' + (i + 1) + ' de ' + total;
          var boton = crear('button', 'esn-galeria__foto');
          var mini = crear('img');
          var lamina = crear('div', 'esn-galeria__lamina');
          var grande = crear('img');
          boton.type = 'button';
          boton.style.setProperty('--p', (foto[1] / foto[2]).toFixed(4));
          mini.loading = 'lazy';
          mini.decoding = 'async';
          mini.alt = alt;
          mini.src = ruta + '-m.webp';
          boton.appendChild(mini);
          boton.addEventListener('click', function () {
            verFoto(i);
          });
          grande.alt = alt;
          grande.width = foto[1];
          grande.height = foto[2];
          grande.decoding = 'async';
          grande.setAttribute('data-src', ruta + '.webp');
          lamina.appendChild(grande);
          rejilla.appendChild(boton);
          tira.appendChild(lamina);
          miniaturas.push(boton);
          laminas.push(lamina);
          creditos.push(extra.autor ? extra : null);
          if (extra.autor) {
            ajenas.push(extra);
          }
        });
        if (ajenas.length) {
          var autores = crear('p', 'esn-galeria__autores', 'Fotos de Wikimedia Commons, por orden: ');
          ajenas.forEach(function (extra, n) {
            autores.append(n ? '; ' : '');
            ponerCredito(autores, extra);
          });
          autores.append('.');
          seccion.appendChild(autores);
        }
        contenido.appendChild(seccion);
      });
      credito.hidden = !creditos.some(Boolean);
    }

    function abrir(clave, nombre) {
      var turno = ++pedido;
      contenido.textContent = '';
      tira.textContent = '';
      miniaturas = [];
      laminas = [];
      creditos = [];
      titulo.textContent = nombre;
      esconderVisor();
      fotos.inert = false;
      document.documentElement.classList.add('esn-galeria-abierta');
      dialogo.showModal();
      fotos.scrollTop = 0;

      datos = datos || fetch(base + 'galeria.json', {cache: 'no-cache'}).then(function (respuesta) {
        if (!respuesta.ok) {
          throw new Error(respuesta.status);
        }
        return respuesta.json();
      });
      datos.then(function (viajes) {
        if (turno === pedido) {
          titulo.textContent = viajes[clave].nombre;
          pintar(viajes[clave], clave);
        }
      }).catch(function () {
        datos = null;
        if (turno === pedido) {
          contenido.textContent = '';
          contenido.appendChild(crear('p', 'esn-galeria__error', 'No se han podido cargar las fotos. Cierra la galería y vuelve a intentarlo.'));
        }
      });
    }

    cerrar.addEventListener('click', function () {
      dialogo.close();
    });
    volver.addEventListener('click', function (evento) {
      verTodas(evento.detail > 0); // con el teclado, al momento
    });
    anterior.addEventListener('click', function () {
      irA(actual - 1);
    });
    siguiente.addEventListener('click', function () {
      irA(actual + 1);
    });

    // Al deslizar con el dedo, la cuenta sigue a la foto que queda centrada.
    var espera = null;
    tira.addEventListener('scroll', function () {
      clearTimeout(espera);
      espera = setTimeout(function () {
        var i = Math.round(tira.scrollLeft / tira.clientWidth);
        if (!visor.hidden && i !== actual && laminas[i]) {
          marcar(i);
        }
      }, 90);
    }, {passive: true});
    window.addEventListener('resize', function () {
      if (!visor.hidden) {
        irA(actual, true);
      }
    });

    dialogo.addEventListener('keydown', function (evento) {
      if (visor.hidden) {
        return;
      }
      if (evento.key === 'Escape') {
        // Con una foto en grande, Escape vuelve a todas las fotos.
        evento.preventDefault();
        verTodas();
      }
      else if (evento.key === 'ArrowLeft' || evento.key === 'ArrowRight') {
        evento.preventDefault();
        // Con el teclado, al momento: se pasan muchas seguidas.
        irA(actual + (evento.key === 'ArrowRight' ? 1 : -1), true);
      }
    });
    // El gesto «atrás» del móvil hace lo mismo que Escape.
    dialogo.addEventListener('cancel', function (evento) {
      if (!visor.hidden) {
        evento.preventDefault();
        verTodas();
      }
    });
    dialogo.addEventListener('close', function () {
      pedido++;
      document.documentElement.classList.remove('esn-galeria-abierta');
    });

    return abrir;
  }

  window.esnCrearGaleria = crearGaleria;

  function initViajes() {
    var seccion = document.querySelector('.esn-viajes');
    if (!seccion) {
      return;
    }
    var viajes = seccion.querySelectorAll('.esn-viajes__viaje');
    var abrirGaleria = null;

    function abrirViaje(viaje) {
      viajes.forEach(function (otro) {
        otro.classList.toggle('is-abierto', otro === viaje);
      });
    }

    viajes.forEach(function (viaje) {
      // Nombre en vertical de las fotos cerradas (ordenador). Se copia del
      // título para no escribirlo dos veces en el bloque; los lectores de
      // pantalla ya leen el título.
      var nombre = viaje.querySelector('.esn-viajes__nombre');
      // Los nombres de los sitios no se traducen: Google convertía «Tarifa» en
      // «Fee» y «Granada» en «Grenade».
      nombre.classList.add('notranslate');
      var lomo = document.createElement('div');
      lomo.className = 'esn-viajes__lomo notranslate';
      lomo.setAttribute('aria-hidden', 'true');
      var texto = document.createElement('span');
      texto.textContent = nombre.firstChild.textContent.trim();
      lomo.appendChild(texto);
      viaje.appendChild(lomo);

      // Con ratón se abre al pasar; con el dedo, al tocar; con el teclado, al
      // llegar a su botón.
      viaje.addEventListener('pointerenter', function (evento) {
        if (evento.pointerType === 'mouse') {
          abrirViaje(viaje);
        }
      });
      viaje.addEventListener('click', function () {
        abrirViaje(viaje);
      });
      viaje.addEventListener('focusin', function () {
        abrirViaje(viaje);
      });
      viaje.querySelector('.esn-viajes__boton').addEventListener('click', function () {
        abrirGaleria = abrirGaleria || crearGaleria(seccion.getAttribute('data-base'));
        abrirGaleria(viaje.getAttribute('data-viaje'), viaje.querySelector('.esn-viajes__nombre').textContent);
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initViajes);
  }
  else {
    initViajes();
  }
})();
