<?php

namespace Drupal\esn_partners\Form;

use Drupal\Core\Form\ConfirmFormBase;
use Drupal\Core\Form\FormStateInterface;
use Drupal\Core\Url;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

/**
 * Pregunta antes de borrar una propuesta.
 */
class Borrar extends ConfirmFormBase {

  /**
   * La propuesta (fila de esn_partners_propuestas).
   *
   * @var object
   */
  protected $propuesta;

  /**
   * {@inheritdoc}
   */
  public function getFormId() {
    return 'esn_partners_borrar';
  }

  /**
   * {@inheritdoc}
   */
  public function buildForm(array $form, FormStateInterface $form_state, $propuesta = NULL) {
    $this->propuesta = \Drupal::database()->select('esn_partners_propuestas', 'p')
      ->fields('p', ['id', 'empresa'])
      ->condition('id', $propuesta)
      ->execute()
      ->fetchObject();
    if (!$this->propuesta) {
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
    return '¿Borrar la propuesta de ' . $this->propuesta->empresa . '?';
  }

  /**
   * {@inheritdoc}
   */
  public function getDescription() {
    return 'Se borran sus datos y su propuesta. No se puede deshacer.';
  }

  /**
   * {@inheritdoc}
   */
  public function getConfirmText() {
    return 'Borrar';
  }

  /**
   * {@inheritdoc}
   */
  public function getCancelUrl() {
    return Url::fromRoute('esn_partners.lista');
  }

  /**
   * {@inheritdoc}
   */
  public function submitForm(array &$form, FormStateInterface $form_state) {
    \Drupal::database()->delete('esn_partners_propuestas')->condition('id', $this->propuesta->id)->execute();
    $this->messenger()->addStatus('Propuesta borrada.');
    $form_state->setRedirectUrl($this->getCancelUrl());
  }

}
