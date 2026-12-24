/**
 * @file
 * La estrella de ESN acompaña al cursor en la portada, con su centro en la
 * punta de la flecha y rodando hacia donde va. El cursor normal no cambia.
 */
(function () {
  'use strict';

  var FRENADA = 110; // ms: cuanto más alto, más tarda en dejar de girar
  var QUIETO = 1300; // ms sin mover el ratón antes de esconderse

  var raton = window.matchMedia('(hover: hover) and (pointer: fine)');
  var calma = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!document.body.classList.contains('path-frontpage')) {
    return;
  }

  var estrella = null;
  var imagen = null;
  var visible = false;
  var x = 0;
  var y = 0;
  var giro = 0;
  var destinoGiro = 0;
  var cuadro = null;
  var ultimo = 0;
  var descanso = null;

  function crear() {
    estrella = document.createElement('div');
    estrella.className = 'esn-cursor';
    estrella.setAttribute('aria-hidden', 'true');
    imagen = document.createElement('img');
    imagen.src = 'themes/custom/esn_redesign/images/estrella-esn.svg';
    imagen.alt = '';
    estrella.appendChild(imagen);
    document.body.appendChild(estrella);
  }

  function esconder() {
    clearTimeout(descanso);
    visible = false;
    if (estrella) {
      estrella.classList.remove('is-visible');
    }
  }

  // La posición es exacta; solo el giro va suavizado, y al parar se frena poco
  // a poco. Trabaja mientras queda giro por dar.
  function avanzar(ahora) {
    var paso = 1 - Math.exp(-Math.min(50, ahora - ultimo) / FRENADA);
    ultimo = ahora;
    giro += (destinoGiro - giro) * paso;
    estrella.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) rotate(' + giro.toFixed(1) + 'deg)';
    cuadro = Math.abs(destinoGiro - giro) > 0.2 ? window.requestAnimationFrame(avanzar) : null;
  }

  document.addEventListener('pointermove', function (evento) {
    if (evento.pointerType !== 'mouse' || !raton.matches || calma.matches) {
      esconder();
      return;
    }
    if (!estrella) {
      crear();
    }
    if (visible) {
      var dx = evento.clientX - x;
      var dy = evento.clientY - y;
      destinoGiro += (Math.abs(dx) > Math.abs(dy) ? dx : dy) * 1.2;
    }
    else {
      visible = true;
      estrella.classList.add('is-visible');
    }
    x = evento.clientX;
    y = evento.clientY;
    var debajo = evento.target.closest ? evento.target : document.body;
    estrella.classList.toggle('is-enlace', !!debajo.closest('a, button, summary, label, [role="button"]'));
    clearTimeout(descanso);
    descanso = setTimeout(esconder, QUIETO);
    if (!cuadro) {
      ultimo = performance.now();
      cuadro = window.requestAnimationFrame(avanzar);
    }
  }, {passive: true});

  // Dentro de los mapas y los vídeos de fuera no se sabe dónde está el ratón (si
  // el navegador no avisa al entrar, se esconde igual por estar quieta).
  document.addEventListener('pointerover', function (evento) {
    if (evento.target.tagName === 'IFRAME') {
      esconder();
    }
  }, {passive: true});
  document.documentElement.addEventListener('pointerleave', esconder);
})();
