<?php

namespace Drupal\esn_viajes\Form;

use Drupal\Core\Form\ConfirmFormBase;
use Drupal\Core\Form\FormStateInterface;
use Drupal\Core\Url;
use Drupal\node\NodeInterface;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

/**
 * Pregunta antes de quitar a alguien de una lista de espera.
 */
class Quitar extends ConfirmFormBase {

  /**
   * El viaje.
   *
   * @var \Drupal\node\NodeInterface
   */
  protected $viaje;

  /**
   * La persona (fila de esn_viajes_espera).
   *
   * @var object
   */
  protected $persona;

  /**
   * {@inheritdoc}
   */
  public function getFormId() {
    return 'esn_viajes_quitar';
  }

  /**
   * {@inheritdoc}
   */
  public function buildForm(array $form, FormStateInterface $form_state, NodeInterface $node = NULL, $persona = NULL) {
    $this->viaje = $node;
    $this->persona = esn_viajes_apuntados($node->id())[$persona] ?? NULL;
    if (!$this->persona) {
      throw new NotFoundHttpException();
    }
    $form = parent::buildForm($form, $form_state);
    // El tema de administración puede no enseñar el título de la página.
    $form['pregunta'] = ['#type' => 'html_tag', '#tag' => 'h2', '#value' => htmlspecialchars($this->getQuestion()), '#weight' => -10];
    return $form;
  }

  /**
   * {@inheritdoc}
   */
  public function getQuestion() {
    return '¿Quitar a ' . $this->persona->nombre . ' de la lista de espera de ' . $this->viaje->label() . '?';
  }

  /**
   * {@inheritdoc}
   */
  public function getDescription() {
    return 'Se borran su nombre y su correo. No se puede deshacer.';
  }

  /**
   * {@inheritdoc}
   */
  public function getConfirmText() {
    return 'Quitar';
  }

  /**
   * {@inheritdoc}
   */
  public function getCancelUrl() {
    return Url::fromRoute('esn_viajes.lista', ['node' => $this->viaje->id()]);
  }

  /**
   * {@inheritdoc}
   */
  public function submitForm(array &$form, FormStateInterface $form_state) {
    \Drupal::database()->delete('esn_viajes_espera')
      ->condition('id', $this->persona->id)
      ->condition('nid', $this->viaje->id())
      ->execute();
    $this->messenger()->addStatus('Quitado de la lista.');
    $form_state->setRedirectUrl($this->getCancelUrl());
  }

}
