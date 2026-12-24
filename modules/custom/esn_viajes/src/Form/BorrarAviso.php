<?php

namespace Drupal\esn_viajes\Form;

use Drupal\Core\Form\FormBase;
use Drupal\Core\Form\FormStateInterface;
use Drupal\Core\Url;
use Drupal\node\Entity\Node;

/**
 * El enlace «Ya no quiero el aviso» de los correos.
 *
 * Pide un clic, porque algunos programas de correo abren solos los enlaces.
 */
class BorrarAviso extends FormBase {

  /**
   * {@inheritdoc}
   */
  public function getFormId() {
    return 'esn_viajes_borrar_aviso';
  }

  /**
   * {@inheritdoc}
   */
  public function buildForm(array $form, FormStateInterface $form_state, $clave = NULL) {
    $aviso = \Drupal::database()->query('SELECT id, nid FROM {esn_viajes_avisos} WHERE clave = :clave', [':clave' => $clave])->fetchObject();
    $node = $aviso ? Node::load($aviso->nid) : NULL;
    $form_state->set('id', $aviso->id ?? 0);
    $form['#cache']['max-age'] = 0;
    $form['#attributes']['class'][] = 'esn-lista-espera';
    $form['titulo'] = [
      '#type' => 'html_tag',
      '#tag' => 'h1',
      '#value' => $aviso ? 'Quitar el aviso' : 'No tienes este aviso',
      '#attributes' => ['class' => ['esn-lista-espera__titulo']],
    ];
    $form['texto'] = [
      '#type' => 'html_tag',
      '#tag' => 'p',
      '#value' => $aviso
        ? 'Borramos tu correo del aviso de ' . htmlspecialchars($node ? $node->label() : 'este viaje') . ' y no te escribimos más por él.'
        : 'Tu correo ya no está apuntado: no te escribiremos más por este viaje.',
      '#attributes' => ['class' => ['esn-lista-espera__texto']],
    ];
    $form['actions'] = ['#type' => 'actions'];
    if ($aviso) {
      $form['actions']['enviar'] = ['#type' => 'submit', '#value' => 'Quitar el aviso', '#button_type' => 'primary'];
    }
    $form['actions']['volver'] = [
      '#type' => 'link',
      '#title' => 'Ir a Eventos',
      '#url' => Url::fromRoute('view.eventos_esn.page_1'),
      '#attributes' => ['class' => ['esn-lista-espera__volver']],
    ];
    return $form;
  }

  /**
   * {@inheritdoc}
   */
  public function submitForm(array &$form, FormStateInterface $form_state) {
    \Drupal::database()->delete('esn_viajes_avisos')->condition('id', $form_state->get('id'))->execute();
  }

}
