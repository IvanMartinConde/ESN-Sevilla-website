/**
 * @file
 * «¿Quieres ser nuestro partner?» (/hazte-partner): el cupón se va rellenando
 * con el nombre de la empresa. El estilo está en
 * css/partner.css; el formulario, en el módulo esn_partners.
 */
(function () {
  'use strict';
  var formulario = document.querySelector('.esn-partner');
  if (!formulario) {
    return;
  }

  // Ya enviada, o con algo por corregir: se lleva ahí el foco.
  var aviso = formulario.querySelector('#esn-partner-gracias, .messages');
  if (aviso) {
    aviso.tabIndex = -1;
    aviso.style.outline = '0';
    aviso.focus({preventScroll: true});
    aviso.scrollIntoView({block: 'center'});
  }

  var nombre = formulario.querySelector('[name="empresa"]');
  if (!nombre) {
    return;
  }
  var empresa = formulario.querySelector('[data-cupon-empresa]');
  var vacio = empresa.textContent;
  function rellenar() {
    empresa.textContent = nombre.value.trim() || vacio;
  }
  formulario.addEventListener('input', function (evento) {
    // Lo que se está corrigiendo deja de salir en rojo.
    evento.target.classList.remove('error');
    evento.target.removeAttribute('aria-invalid');
    rellenar();
  });
  rellenar();

  // Una pulsación, un envío.
  var boton = formulario.querySelector('.form-submit');
  formulario.addEventListener('submit', function (evento) {
    if (boton.getAttribute('aria-disabled') === 'true') {
      evento.preventDefault();
      return;
    }
    boton.setAttribute('aria-disabled', 'true');
    boton.value = 'Enviando…';
  });
  window.addEventListener('pageshow', function (evento) {
    if (evento.persisted) {
      boton.removeAttribute('aria-disabled');
      boton.value = 'Enviar propuesta';
      rellenar();
    }
  });
})();
