<?php

namespace Drupal\esn_partners\Form;

use Drupal\Core\Form\FormBase;
use Drupal\Core\Form\FormStateInterface;
use Drupal\Core\Render\Markup;
use Drupal\Core\Url;
use Drupal\image\Entity\ImageStyle;

/**
 * «¿Quieres ser nuestro partner?».
 */
class Propuesta extends FormBase {

  /**
   * Envíos por hora desde una misma conexión.
   */
  const ENVIOS_POR_HORA = 10;

  /**
   * Los logotipos que salen primero. Si alguno se retira, entra otro.
   */
  const LOGOS = ['Gitana Loca', 'Acuario de Sevilla', 'Long Rock', 'Piki Clubs', 'CrossFit Viapol', 'Cuesta Sport'];

  /**
   * {@inheritdoc}
   */
  public function getFormId() {
    return 'esn_partners_propuesta';
  }

  /**
   * {@inheritdoc}
   */
  public function buildForm(array $form, FormStateInterface $form_state) {
    $form['#theme'] = ['esn_partners_propuesta'];
    $form['#attributes']['class'] = ['esn-locales', 'esn-partner'];
    $form['#enviada'] = $this->getRequest()->query->has('enviada');
    $form['#logos'] = $this->logos();
    $form['#cache']['contexts'][] = 'url.query_args:enviada';
    $form['#cache']['tags'][] = 'node_list:partners';
    if ($form['#enviada']) {
      return $form;
    }

    $opcional = function ($nombre) {
      return Markup::create($nombre . ' <small>(opcional)</small>');
    };
    $form['empresa'] = [
      '#type' => 'textfield',
      '#title' => 'Nombre de la empresa o proyecto',
      '#required' => TRUE,
      '#required_error' => 'Escribe el nombre de la empresa o proyecto.',
      '#maxlength' => 120,
      '#attributes' => ['autocomplete' => 'organization'],
    ];
    $form['contacto'] = [
      '#type' => 'textfield',
      '#title' => 'Persona de contacto',
      '#required' => TRUE,
      '#required_error' => 'Escribe el nombre de la persona de contacto.',
      '#maxlength' => 120,
      '#attributes' => ['autocomplete' => 'name'],
    ];
    $form['correo'] = [
      '#type' => 'email',
      '#title' => 'Correo electrónico',
      '#required' => TRUE,
      '#required_error' => 'Escribe tu correo.',
      '#maxlength' => 254,
      '#attributes' => ['autocomplete' => 'email'],
    ];
    $form['telefono'] = [
      '#type' => 'tel',
      '#title' => $opcional('Teléfono'),
      '#maxlength' => 40,
      '#attributes' => ['autocomplete' => 'tel'],
    ];
    $form['web'] = [
      '#type' => 'textfield',
      '#title' => $opcional('Web o Instagram'),
      '#maxlength' => 200,
      '#attributes' => ['autocapitalize' => 'none', 'spellcheck' => 'false'],
    ];
    $form['idea'] = [
      '#type' => 'textarea',
      '#title' => 'Tu propuesta',
      '#required' => TRUE,
      '#required_error' => 'Cuéntanos tu propuesta.',
      '#maxlength' => 5000,
      '#rows' => 6,
    ];
    $form['acepto'] = [
      '#type' => 'checkbox',
      '#title' => $this->t('He leído la <a href=":url" target="_blank" rel="noopener">política de privacidad</a> y acepto que ESN Sevilla use mis datos para responder a esta propuesta.', [
        ':url' => Url::fromUserInput('/politicaprivacidad')->toString(),
      ]),
      '#required' => TRUE,
      '#required_error' => 'Para enviarla tienes que aceptar la política de privacidad.',
    ];
    $form['actions'] = ['#type' => 'actions'];
    $form['actions']['enviar'] = [
      '#type' => 'submit',
      '#value' => 'Enviar propuesta',
      '#button_type' => 'primary',
    ];
    return $form;
  }

  /**
   * Seis logotipos de locales que ya colaboran.
   */
  protected function logos() {
    $almacen = \Drupal::entityTypeManager()->getStorage('node');
    $nids = \Drupal::entityQuery('node')
      ->accessCheck(TRUE)
      ->condition('type', 'partners')
      ->condition('status', 1)
      ->exists('field_image')
      ->sort('title')
      ->execute();
    $estilo = ImageStyle::load('footer');
    $logos = [];
    foreach ($almacen->loadMultiple($nids) as $nodo) {
      $nombre = trim($nodo->label());
      $imagen = $nodo->get('field_image')->entity;
      if ($estilo && $imagen && file_exists($imagen->getFileUri())) {
        $puesto = array_search($nombre, self::LOGOS);
        $logos[] = [
          'puesto' => $puesto === FALSE ? 99 : $puesto,
          'nombre' => $nombre,
          'src' => \Drupal::service('file_url_generator')->transformRelative($estilo->buildUrl($imagen->getFileUri())),
        ];
      }
    }
    usort($logos, function ($a, $b) {
      return $a['puesto'] <=> $b['puesto'];
    });
    return array_slice($logos, 0, 6);
  }

  /**
   * {@inheritdoc}
   */
  public function validateForm(array &$form, FormStateInterface $form_state) {
    // Una sola línea: van en el asunto y en la lista de datos del correo.
    foreach (['empresa', 'contacto', 'correo', 'telefono', 'web'] as $campo) {
      $form_state->setValue($campo, trim(preg_replace('/\s+/u', ' ', (string) $form_state->getValue($campo))));
    }
    $form_state->setValue('idea', trim(str_replace("\r\n", "\n", (string) $form_state->getValue('idea'))));

    $vacios = [
      'empresa' => 'Escribe el nombre de la empresa o proyecto.',
      'contacto' => 'Escribe el nombre de la persona de contacto.',
      'idea' => 'Cuéntanos tu propuesta.',
    ];
    foreach ($vacios as $campo => $aviso) {
      if ($form_state->getValue($campo) === '' && !$form_state->getError($form[$campo])) {
        $form_state->setErrorByName($campo, $aviso);
      }
    }
    if (!mb_check_encoding($form_state->getValue('correo'), 'ASCII') && !$form_state->getError($form['correo'])) {
      $form_state->setErrorByName('correo', 'Ese correo lleva letras que no podemos usar. Prueba con otro.');
    }
    if (!$form_state->getErrors() && !\Drupal::flood()->isAllowed('esn_partners.propuesta', self::ENVIOS_POR_HORA, 3600)) {
      $form_state->setErrorByName('', 'Han llegado muchas propuestas desde esta conexión. Inténtalo dentro de un rato.');
    }
  }

  /**
   * {@inheritdoc}
   */
  public function submitForm(array &$form, FormStateInterface $form_state) {
    \Drupal::flood()->register('esn_partners.propuesta', 3600);
    $datos = array_intersect_key($form_state->getValues(), array_flip(['empresa', 'contacto', 'correo', 'telefono', 'web', 'idea']));
    $datos['recibida'] = \Drupal::time()->getRequestTime();
    $datos['id'] = \Drupal::database()->insert('esn_partners_propuestas')->fields($datos)->execute();
    esn_partners_mandar((object) $datos);
    $form_state->setRedirect('esn_partners.propuesta', [], ['query' => ['enviada' => 1]]);
  }

}
