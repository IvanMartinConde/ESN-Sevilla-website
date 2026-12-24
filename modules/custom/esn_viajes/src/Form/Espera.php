<?php

namespace Drupal\esn_viajes\Form;

use Drupal\Core\Access\AccessResult;
use Drupal\Core\Database\IntegrityConstraintViolationException;
use Drupal\Core\Form\FormBase;
use Drupal\Core\Form\FormStateInterface;
use Drupal\Core\Session\AccountInterface;
use Drupal\Core\Url;
use Drupal\node\NodeInterface;

/**
 * Apuntarse a la lista de espera de un viaje agotado.
 *
 * Es una página normal; en Eventos, js/eventos.js del tema la abre en una
 * ventana. Una vez por correo y viaje.
 */
class Espera extends FormBase {

  /**
   * Envíos por hora desde una misma conexión. Amplio, porque en la universidad
   * o en una residencia muchos comparten la misma.
   */
  const ENVIOS_POR_HORA = 60;

  /**
   * Solo si el viaje está publicado, agotado y aún no ha salido.
   */
  public function acceso(NodeInterface $node, AccountInterface $account) {
    $abierta = $node->bundle() === 'evento'
      && $node->hasField('field_agotado')
      && $node->get('field_agotado')->value
      && !$node->get('field_fecha_del_evento')->isEmpty();
    if ($abierta) {
      [$salida] = esn_viajes_dias($node);
      $abierta = $salida >= new \DateTimeImmutable('today', $salida->getTimezone());
    }
    return AccessResult::allowedIf($abierta)
      ->addCacheableDependency($node)
      ->setCacheMaxAge(3600)
      ->andIf($node->access('view', $account, TRUE));
  }

  /**
   * El título de la página.
   */
  public function titulo(NodeInterface $node) {
    return 'Lista de espera: ' . $node->label();
  }

  /**
   * {@inheritdoc}
   */
  public function getFormId() {
    return 'esn_viajes_espera';
  }

  /**
   * {@inheritdoc}
   */
  public function buildForm(array $form, FormStateInterface $form_state, NodeInterface $node = NULL) {
    $form_state->set('nid', $node->id());
    $hecho = $this->getRequest()->query->has('apuntado');
    $form['#attributes']['class'][] = 'esn-lista-espera';
    $form['#cache']['contexts'][] = 'url.query_args:apuntado';
    $form['#cache']['tags'] = $node->getCacheTags();

    $form['titulo'] = [
      '#type' => 'html_tag',
      '#tag' => 'h1',
      '#value' => $hecho ? 'Ya estás en la lista' : 'Lista de espera: ' . htmlspecialchars($node->label()),
      '#attributes' => ['class' => ['esn-lista-espera__titulo'], 'id' => 'esn-lista-espera-titulo'],
    ];
    $form['texto'] = [
      '#type' => 'html_tag',
      '#tag' => 'p',
      '#value' => $hecho
        ? 'Si se libera una plaza para <strong>' . htmlspecialchars($node->label()) . '</strong>, te escribimos al correo que nos has dado.'
        : 'Si se libera una plaza, te escribimos. Apuntarte no te reserva sitio.',
      '#attributes' => ['class' => ['esn-lista-espera__texto']],
    ];
    $volver = [
      '#type' => 'link',
      '#title' => 'Volver a Eventos',
      '#url' => Url::fromRoute('view.eventos_esn.page_1', [], ['fragment' => 'evento-' . $node->id()]),
      '#attributes' => ['class' => ['esn-lista-espera__volver']],
    ];
    if ($hecho) {
      $form['volver'] = $volver;
      return $form;
    }

    $form['nombre'] = [
      '#type' => 'textfield',
      '#title' => 'Nombre y apellidos',
      '#required' => TRUE,
      '#maxlength' => 120,
      '#attributes' => ['autocomplete' => 'name'],
    ];
    $form['correo'] = [
      '#type' => 'email',
      '#title' => 'Correo electrónico',
      '#required' => TRUE,
      '#maxlength' => 254,
      '#attributes' => ['autocomplete' => 'email'],
    ];
    $form['acepto'] = [
      '#type' => 'checkbox',
      '#title' => $this->t('He leído la <a href=":url" target="_blank" rel="noopener">política de privacidad</a> y acepto que ESN Sevilla use estos datos para avisarme. Se borran @dias días después del viaje.', [
        ':url' => Url::fromUserInput('/politicaprivacidad')->toString(),
        '@dias' => ESN_VIAJES_DIAS_LISTA,
      ]),
      '#required' => TRUE,
      '#required_error' => 'Para apuntarte tienes que aceptar la política de privacidad.',
    ];
    $form['actions'] = ['#type' => 'actions'];
    $form['actions']['enviar'] = [
      '#type' => 'submit',
      '#value' => 'Apuntarme',
      '#button_type' => 'primary',
    ];
    $form['actions']['volver'] = $volver;
    return $form;
  }

  /**
   * {@inheritdoc}
   */
  public function validateForm(array &$form, FormStateInterface $form_state) {
    $nombre = trim(preg_replace('/[\p{C}\s]+/u', ' ', $form_state->getValue('nombre')));
    if ($nombre === '' && !$form_state->getError($form['nombre'])) {
      $form_state->setErrorByName('nombre', 'Escribe tu nombre.');
    }
    $correo = mb_strtolower(trim($form_state->getValue('correo')));
    if (!mb_check_encoding($correo, 'ASCII') && !$form_state->getError($form['correo'])) {
      $form_state->setErrorByName('correo', 'Ese correo lleva letras que no podemos usar. Prueba con otro.');
    }
    $form_state->setValue('nombre', $nombre);
    $form_state->setValue('correo', $correo);

    $control = \Drupal::flood();
    if (!$form_state->getErrors() && !$control->isAllowed('esn_viajes.espera', self::ENVIOS_POR_HORA, 3600)) {
      $form_state->setErrorByName('', 'Se ha apuntado mucha gente desde esta conexión. Inténtalo dentro de un rato.');
    }
  }

  /**
   * {@inheritdoc}
   */
  public function submitForm(array &$form, FormStateInterface $form_state) {
    \Drupal::flood()->register('esn_viajes.espera', 3600);
    $nid = $form_state->get('nid');
    try {
      \Drupal::database()->insert('esn_viajes_espera')->fields([
        'nid' => $nid,
        'nombre' => $form_state->getValue('nombre'),
        'correo' => $form_state->getValue('correo'),
        'apuntado' => \Drupal::time()->getRequestTime(),
      ])->execute();
    }
    catch (IntegrityConstraintViolationException $e) {
      // Ese correo ya estaba: conserva su sitio, y no se dice, para que nadie
      // pueda averiguar si otra persona está apuntada.
    }
    $form_state->setRedirect('esn_viajes.espera', ['node' => $nid], ['query' => ['apuntado' => 1]]);
  }

}
