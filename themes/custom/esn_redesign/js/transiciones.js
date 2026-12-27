/**
 * De una página a otra (css/transiciones.css): decide si la tarjeta del pack
 * viaja de la portada a la página ESNcard. Va escrito dentro de la página
 * (esn_redesign.theme), porque tiene que estar listo antes de que se pinte.
 */
(function () {
  var raiz = document.documentElement;
  var CLAVE = 'esn-tarjeta-viaja';
  function seVe(e) {
    var r = e && e.getBoundingClientRect();
    return !!r && r.width > 0 && r.top < window.innerHeight * 0.85 && r.bottom > window.innerHeight * 0.15;
  }
  // Al salir: solo hacia la ESNcard y con la tarjeta del pack a la vista.
  window.addEventListener('pageswap', function (e) {
    try {
      sessionStorage.removeItem(CLAVE);
      if (e.viewTransition && e.activation && /\/esncard$/i.test(new URL(e.activation.entry.url).pathname) &&
          !matchMedia('(prefers-reduced-motion: reduce)').matches && seVe(document.querySelector('.esn-pack__tarjeta'))) {
        raiz.classList.add('esn-lleva-tarjeta');
        sessionStorage.setItem(CLAVE, '1');
        // Si se vuelve atrás, la portada sigue como estaba.
        e.viewTransition.finished.finally(function () { raiz.classList.remove('esn-lleva-tarjeta'); });
      }
    } catch (error) { /* sin permiso para guardar: solo el fundido */ }
  });
  // Al llegar.
  window.addEventListener('pagereveal', function (e) {
    try {
      var viaja = sessionStorage.getItem(CLAVE);
      sessionStorage.removeItem(CLAVE);
      if (viaja && e.viewTransition && seVe(document.querySelector('.esn-tarjeta__escena'))) {
        raiz.classList.add('esn-trae-tarjeta', 'esn-tarjeta-puesta');
        e.viewTransition.finished.finally(function () { raiz.classList.remove('esn-trae-tarjeta'); });
      }
    } catch (error) { /* solo el fundido */ }
  });
})();
