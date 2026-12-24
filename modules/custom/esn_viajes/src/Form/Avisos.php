<?php

namespace Drupal\esn_viajes\Form;

use Drupal\Core\Form\FormBase;
use Drupal\Core\Form\FormStateInterface;
use Drupal\Core\Url;
use Drupal\node\NodeInterface;

/**
 * Quién ha pedido que le avisen de un viaje y si ya se le ha escrito.
 */
class Avisos extends FormBase {

  /**
   * {@inheritdoc}
   */
  public function getFormId() {
    return 'esn_viajes_avisos';
  }

  /**
   * {@inheritdoc}
   */
  public function buildForm(array $form, FormStateInterface $form_state, NodeInterface $node = NULL) {
    $form_state->set('nid', $node->id());
    $form['#cache']['max-age'] = 0;
    $avisos = esn_viajes_apuntados($node->id(), 'esn_viajes_avisos');
    $fechas = \Drupal::service('date.formatter');

    $form['cabecera'] = [
      '#type' => 'html_tag',
      '#tag' => 'h2',
      '#value' => 'Avisos de ' . htmlspecialchars($node->label()) . ': ' . \Drupal::translation()->formatPlural(count($avisos), '1 persona', '@count personas'),
    ];
    $form['enlaces'] = [
      '#theme' => 'item_list',
      '#items' => [
        ['#type' => 'link', '#title' => 'Todas las listas', '#url' => Url::fromRoute('esn_viajes.listas')],
        ['#type' => 'link', '#title' => 'Editar el viaje', '#url' => $node->toUrl('edit-form')],
      ],
    ];
    $form['nota'] = [
      '#markup' => '<p>El correo sale solo, una vez a cada persona, cuando guardas el viaje con el enlace de compra. La lista se borra ' . ESN_VIAJES_DIAS_LISTA . ' días después del viaje.</p>',
    ];
    $form['personas'] = [
      '#type' => 'table',
      '#header' => ['Correo', 'Se apuntó', 'Aviso', 'Quitar'],
      '#empty' => 'Aún no lo ha pedido nadie.',
    ];
    foreach ($avisos as $id => $aviso) {
      $estado = 'Pendiente';
      if ($aviso->enviado) {
        $estado = 'Enviado el ' . $fechas->format($aviso->enviado, 'custom', 'd/m/Y H:i', 'Europe/Madrid');
      }
      elseif ($aviso->intentos >= ESN_VIAJES_INTENTOS) {
        $estado = 'No se ha podido enviar';
      }
      $form['personas'][$id] = [
        'correo' => ['#plain_text' => $aviso->correo],
        'apuntado' => ['#plain_text' => $fechas->format($aviso->apuntado, 'custom', 'd/m/Y H:i', 'Europe/Madrid')],
        'estado' => ['#plain_text' => $estado],
        'quitar' => ['#type' => 'checkbox', '#title' => 'Quitar ' . $aviso->correo, '#title_display' => 'invisible'],
      ];
    }
    $form['actions'] = ['#type' => 'actions'];
    if ($avisos) {
      $form['actions']['quitar'] = ['#type' => 'submit', '#value' => 'Quitar los marcados'];
    }
    $form['actions']['prueba'] = [
      '#type' => 'submit',
      '#value' => 'Enviarme una prueba',
      '#submit' => ['::prueba'],
    ];
    return $form;
  }

  /**
   * {@inheritdoc}
   */
  public function submitForm(array &$form, FormStateInterface $form_state) {
    $ids = [];
    foreach ((array) $form_state->getValue('personas') as $id => $fila) {
      if (!empty($fila['quitar'])) {
        $ids[] = $id;
      }
    }
    if ($ids) {
      \Drupal::database()->delete('esn_viajes_avisos')
        ->condition('id', $ids, 'IN')
        ->condition('nid', $form_state->get('nid'))
        ->execute();
      $this->messenger()->addStatus('Quitados de la lista.');
    }
  }

  /**
   * Manda el correo solo a quien pulsa el botón, a la dirección de su cuenta.
   */
  public function prueba(array &$form, FormStateInterface $form_state) {
    $correo = $this->currentUser()->getEmail();
    $node = \Drupal::entityTypeManager()->getStorage('node')->load($form_state->get('nid'));
    if ($correo && esn_viajes_mandar_aviso($node, $correo, 'prueba', TRUE)) {
      $this->messenger()->addStatus('Prueba enviada a ' . $correo . '. Si no llega en unos minutos, mira en spam y revisa la configuración del correo.');
    }
    else {
      $this->messenger()->addError('No se ha podido enviar la prueba. Revisa la configuración del correo.');
    }
  }

}
