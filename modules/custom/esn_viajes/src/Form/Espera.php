<?php

namespace Drupal\esn_viajes\Form;

use Drupal\Core\Form\FormStateInterface;
use Drupal\node\NodeInterface;

/**
 * Apuntarse a la lista de espera de un viaje agotado.
 */
class Espera extends Apuntarse {

  /**
   * {@inheritdoc}
   */
  public function getFormId() {
    return 'esn_viajes_espera';
  }

  /**
   * {@inheritdoc}
   */
  protected function abierta(NodeInterface $node) {
    return (bool) $node->get('field_agotado')->value;
  }

  /**
   * {@inheritdoc}
   */
  protected function textos(NodeInterface $node) {
    return [
      'titulo' => 'Lista de espera: ' . $node->label(),
      'texto' => 'Si se libera una plaza, te escribimos. Apuntarte no te reserva sitio.',
      'hecho_titulo' => 'Ya estás en la lista',
      'hecho_texto' => 'Si se libera una plaza para ' . $node->label() . ', te escribimos al correo que nos has dado.',
      'boton' => 'Apuntarme',
      'para_que' => 'mi nombre y mi correo para avisarme',
    ];
  }

  /**
   * {@inheritdoc}
   */
  protected function tabla() {
    return 'esn_viajes_espera';
  }

  /**
   * {@inheritdoc}
   */
  protected function datos(FormStateInterface $form_state) {
    return ['nombre' => $form_state->getValue('nombre')];
  }

  /**
   * {@inheritdoc}
   */
  public function buildForm(array $form, FormStateInterface $form_state, NodeInterface $node = NULL) {
    $form = parent::buildForm($form, $form_state, $node);
    if (isset($form['correo'])) {
      $form['nombre'] = [
        '#type' => 'textfield',
        '#title' => 'Nombre y apellidos',
        '#required' => TRUE,
        '#maxlength' => 120,
        '#attributes' => ['autocomplete' => 'name'],
        '#weight' => 5,
      ];
    }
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
    $form_state->setValue('nombre', $nombre);
    parent::validateForm($form, $form_state);
  }

}
