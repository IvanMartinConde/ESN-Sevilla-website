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
 * Dejar el correo en un viaje: lista de espera (Espera) o aviso (Aviso).
 *
 * Es una página normal; en Eventos, js/eventos.js del tema la abre en una
 * ventana. Una vez por correo y viaje.
 */
abstract class Apuntarse extends FormBase {

  /**
   * Envíos por hora desde una misma conexión. Amplio, porque en la universidad
   * o en una residencia muchos comparten la misma.
   */
  const ENVIOS_POR_HORA = 60;

  /**
   * Si el viaje está en el estado en que uno se puede apuntar.
   */
  abstract protected function abierta(NodeInterface $node);

  /**
   * Los textos: titulo, texto, hecho_titulo, hecho_texto, boton y para_que.
   */
  abstract protected function textos(NodeInterface $node);

  /**
   * La tabla donde se guarda y lo que se guarda además del correo.
   */
  abstract protected function tabla();

  /**
   * Lo que se guarda además del viaje, el correo y la hora.
   */
  abstract protected function datos(FormStateInterface $form_state);

  /**
   * Solo si el viaje está publicado, en el estado que toca y sin salir aún.
   */
  public function acceso(NodeInterface $node, AccountInterface $account) {
    $dias = $node->bundle() === 'evento' && $node->hasField('field_agotado') ? esn_viajes_dias($node) : [];
    $abierta = $dias
      && $dias[0] >= new \DateTimeImmutable('today', $dias[0]->getTimezone())
      && $this->abierta($node);
    return AccessResult::allowedIf($abierta)
      ->addCacheableDependency($node)
      ->setCacheMaxAge(3600)
      ->andIf($node->access('view', $account, TRUE));
  }

  /**
   * El título de la página.
   */
  public function titulo(NodeInterface $node) {
    return $this->textos($node)['titulo'];
  }

  /**
   * {@inheritdoc}
   */
  public function buildForm(array $form, FormStateInterface $form_state, NodeInterface $node = NULL) {
    $form_state->set('nid', $node->id());
    $textos = $this->textos($node);
    $hecho = $this->getRequest()->query->has('apuntado');
    $form['#attributes']['class'][] = 'esn-lista-espera';
    $form['#cache']['contexts'][] = 'url.query_args:apuntado';
    $form['#cache']['tags'] = $node->getCacheTags();

    $form['titulo'] = [
      '#type' => 'html_tag',
      '#tag' => 'h1',
      '#value' => htmlspecialchars($hecho ? $textos['hecho_titulo'] : $textos['titulo']),
      '#attributes' => [
        'class' => $hecho ? ['esn-lista-espera__titulo', 'esn-lista-espera__titulo--hecho'] : ['esn-lista-espera__titulo'],
        'id' => 'esn-lista-espera-titulo',
      ],
    ];
    $form['texto'] = [
      '#type' => 'html_tag',
      '#tag' => 'p',
      '#value' => htmlspecialchars($hecho ? $textos['hecho_texto'] : $textos['texto']),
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

    $form['correo'] = [
      '#type' => 'email',
      '#title' => 'Correo electrónico',
      '#required' => TRUE,
      '#maxlength' => 254,
      '#attributes' => ['autocomplete' => 'email'],
      '#weight' => 10,
    ];
    $form['acepto'] = [
      '#type' => 'checkbox',
      '#title' => $this->t('He leído la <a href=":url" target="_blank" rel="noopener">política de privacidad</a> y acepto que ESN Sevilla use @para_que. Se borra @dias días después del viaje.', [
        ':url' => Url::fromUserInput('/politicaprivacidad')->toString(),
        '@para_que' => $textos['para_que'],
        '@dias' => ESN_VIAJES_DIAS_LISTA,
      ]),
      '#required' => TRUE,
      '#required_error' => 'Para apuntarte tienes que aceptar la política de privacidad.',
      '#weight' => 20,
    ];
    $form['actions'] = ['#type' => 'actions', '#weight' => 30];
    $form['actions']['enviar'] = [
      '#type' => 'submit',
      '#value' => $textos['boton'],
      '#button_type' => 'primary',
    ];
    $form['actions']['volver'] = $volver;
    return $form;
  }

  /**
   * {@inheritdoc}
   */
  public function validateForm(array &$form, FormStateInterface $form_state) {
    $correo = mb_strtolower(trim($form_state->getValue('correo')));
    if (!mb_check_encoding($correo, 'ASCII') && !$form_state->getError($form['correo'])) {
      $form_state->setErrorByName('correo', 'Ese correo lleva letras que no podemos usar. Prueba con otro.');
    }
    $form_state->setValue('correo', $correo);
    if (!$form_state->getErrors() && !\Drupal::flood()->isAllowed('esn_viajes.apuntarse', self::ENVIOS_POR_HORA, 3600)) {
      $form_state->setErrorByName('', 'Se ha apuntado mucha gente desde esta conexión. Inténtalo dentro de un rato.');
    }
  }

  /**
   * {@inheritdoc}
   */
  public function submitForm(array &$form, FormStateInterface $form_state) {
    \Drupal::flood()->register('esn_viajes.apuntarse', 3600);
    $nid = $form_state->get('nid');
    try {
      \Drupal::database()->insert($this->tabla())->fields([
        'nid' => $nid,
        'correo' => $form_state->getValue('correo'),
        'apuntado' => \Drupal::time()->getRequestTime(),
      ] + $this->datos($form_state))->execute();
    }
    catch (IntegrityConstraintViolationException $e) {
      // Ese correo ya estaba: conserva su sitio, y no se dice, para que nadie
      // pueda averiguar si otra persona está apuntada.
    }
    $form_state->setRedirect(\Drupal::routeMatch()->getRouteName(), ['node' => $nid], ['query' => ['apuntado' => 1]]);
  }

}
