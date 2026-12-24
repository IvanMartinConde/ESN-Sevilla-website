<?php

namespace Drupal\esn_viajes\Form;

use Drupal\Component\Utility\Crypt;
use Drupal\Core\Form\FormStateInterface;
use Drupal\node\NodeInterface;

/**
 * «Quiero que me avisen» cuando salgan las entradas de un viaje.
 */
class Aviso extends Apuntarse {

  /**
   * {@inheritdoc}
   */
  public function getFormId() {
    return 'esn_viajes_aviso';
  }

  /**
   * {@inheritdoc}
   */
  protected function abierta(NodeInterface $node) {
    return !$node->get('field_agotado')->value && $node->get('field_enlace_eventup')->isEmpty();
  }

  /**
   * {@inheritdoc}
   */
  protected function textos(NodeInterface $node) {
    return [
      'titulo' => 'Te avisamos: ' . $node->label(),
      'texto' => 'Te mandamos un correo cuando salgan las entradas.',
      'hecho_titulo' => 'Te avisaremos',
      'hecho_texto' => 'Cuando salgan las entradas de ' . $node->label() . ', te llegará un correo. Si no lo ves, mira en la carpeta de spam.',
      'boton' => 'Avisadme',
      'para_que' => 'mi correo para este aviso',
    ];
  }

  /**
   * {@inheritdoc}
   */
  protected function tabla() {
    return 'esn_viajes_avisos';
  }

  /**
   * {@inheritdoc}
   */
  protected function datos(FormStateInterface $form_state) {
    return ['clave' => Crypt::randomBytesBase64(24)];
  }

}
