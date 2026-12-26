/**
 * @file
 * Página de Causas: el panel de azulejos funciona como unas pestañas. La causa
 * elegida queda en la dirección (/causas#cultura) para poder enlazarla.
 * El estilo está en css/causas.css.
 */
(function () {
  'use strict';

  function init() {
    var pagina = document.querySelector('.esn-causas');
    if (!pagina) {
      return;
    }
    var panel = pagina.querySelector('.esn-causas__panel');
    var azulejos = Array.prototype.slice.call(panel.querySelectorAll('.esn-causas__azulejo'));
    var causas = azulejos.map(function (azulejo) {
      return document.getElementById(azulejo.hash.slice(1));
    });
    if (!azulejos.length || causas.indexOf(null) !== -1) {
      return;
    }
    var calma = window.matchMedia('(prefers-reduced-motion: reduce)');
    var actual = -1;

    panel.setAttribute('role', 'tablist');
    azulejos.forEach(function (azulejo, i) {
      azulejo.id = 'azulejo-' + causas[i].id;
      azulejo.setAttribute('role', 'tab');
      azulejo.setAttribute('aria-controls', causas[i].id);
      causas[i].setAttribute('role', 'tabpanel');
      causas[i].setAttribute('aria-labelledby', azulejo.id);
      causas[i].tabIndex = 0;

      azulejo.addEventListener('click', function (e) {
        if (e.ctrlKey || e.metaKey || e.shiftKey) {
          return;
        }
        e.preventDefault();
        elegir(i, true);
        acercar(causas[i]);
      });
    });

    // Con el teclado: flechas, inicio y fin.
    panel.addEventListener('keydown', function (e) {
      var i = azulejos.indexOf(document.activeElement);
      var n = azulejos.length;
      var a = {ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: n - 1}[e.key];
      if (i === -1 || (a === undefined && e.key !== ' ')) {
        return;
      }
      e.preventDefault();
      a = a === undefined ? i : (a + n) % n;
      elegir(a, true);
      azulejos[a].focus();
    });

    function elegir(i, animar) {
      if (i === actual) {
        return;
      }
      actual = i;
      azulejos.forEach(function (azulejo, k) {
        azulejo.setAttribute('aria-selected', k === i ? 'true' : 'false');
        azulejo.tabIndex = k === i ? 0 : -1;
        causas[k].hidden = k !== i;
        causas[k].classList.toggle('is-nueva', k === i && !!animar);
      });
      if (animar) {
        window.history.replaceState(window.history.state, '', azulejos[i].hash);
      }
    }

    // En el móvil y en pantallas bajas el texto queda por debajo: se baja hasta él
    // (cuánto se deja ver del panel es su scroll-margin-top).
    function acercar(causa) {
      if (causa.getBoundingClientRect().top > window.innerHeight * 0.6) {
        causa.scrollIntoView({block: 'start', behavior: calma.matches ? 'auto' : 'smooth'});
      }
    }

    function delEnlace() {
      return causas.findIndex(function (causa) {
        return '#' + causa.id === decodeURIComponent(window.location.hash);
      });
    }

    window.addEventListener('hashchange', function () {
      var i = delEnlace();
      if (i !== -1) {
        elegir(i);
      }
    });

    elegir(Math.max(0, delEnlace()));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  }
  else {
    init();
  }
})();
