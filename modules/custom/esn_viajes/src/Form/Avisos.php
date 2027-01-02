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
      '#markup' => '<p>El correo sale solo, una vez a cada persona, cuando guardas el viaje con el enlace de compra. Si son muchos o el correo falla, la web sigue mandándolos sola. «Enviado» quiere decir que ha salido de la web: si la dirección está mal escrita, no llega. La lista se borra ' . ESN_VIAJES_DIAS_LISTA . ' días después del viaje.</p>',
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
    if ($avisos && esn_viajes_a_la_venta($node) && array_filter($avisos, function ($aviso) { return !$aviso->enviado; })) {
      $form['actions']['enviar'] = [
        '#type' => 'submit',
        '#value' => 'Enviar ahora los que faltan',
        '#submit' => ['::enviar'],
      ];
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
   * Manda ya los que faltan, también los que se habían dado por imposibles.
   */
  public function enviar(array &$form, FormStateInterface $form_state) {
    $nid = $form_state->get('nid');
    \Drupal::database()->update('esn_viajes_avisos')
      ->fields(['intentos' => 0])
      ->condition('nid', $nid)
      ->condition('enviado', 0)
      ->execute();
    $total = esn_viajes_mandar_pendientes(25);
    $traducir = \Drupal::translation();
    if ($total === NULL) {
      $this->messenger()->addWarning('Ya se están mandando. Recarga la página dentro de un minuto.');
      return;
    }
    if ($total['enviados']) {
      $this->messenger()->addStatus($traducir->formatPlural($total['enviados'], 'Enviado 1 aviso.', 'Enviados @count avisos.'));
    }
    if ($total['parado']) {
      $this->messenger()->addError('El correo está fallando. La web lo volverá a intentar sola dentro de media hora. Revisa la configuración del correo.');
    }
    elseif ($quedan = count(esn_viajes_pendientes($nid))) {
      $this->messenger()->addStatus($traducir->formatPlural($quedan, 'Queda 1 por mandar. Saldrá solo en unos minutos.', 'Quedan @count por mandar. Saldrán solos en unos minutos.'));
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
