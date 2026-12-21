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
})();
