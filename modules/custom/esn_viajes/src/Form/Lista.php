<?php

namespace Drupal\esn_viajes\Form;

use Drupal\Core\Form\FormBase;
use Drupal\Core\Form\FormStateInterface;
use Drupal\Core\Url;
use Drupal\node\NodeInterface;

/**
 * La lista de espera de un viaje, para quien la gestiona.
 */
class Lista extends FormBase {

  /**
   * {@inheritdoc}
   */
  public function getFormId() {
    return 'esn_viajes_lista';
  }

  /**
   * {@inheritdoc}
   */
  public function buildForm(array $form, FormStateInterface $form_state, NodeInterface $node = NULL) {
    $form_state->set('nid', $node->id());
    $form['#cache']['max-age'] = 0;
    $personas = esn_viajes_apuntados($node->id());
    $fechas = \Drupal::service('date.formatter');

    $form['cabecera'] = [
      '#type' => 'html_tag',
      '#tag' => 'h2',
      '#value' => htmlspecialchars($node->label()) . ': ' . \Drupal::translation()->formatPlural(count($personas), '1 persona', '@count personas'),
    ];
    $form['enlaces'] = [
      '#theme' => 'item_list',
      '#items' => [
        ['#type' => 'link', '#title' => 'Todas las listas', '#url' => Url::fromRoute('esn_viajes.listas')],
        ['#type' => 'link', '#title' => 'Editar el viaje', '#url' => $node->toUrl('edit-form')],
      ],
    ];
    if ($personas) {
      $form['enlaces']['#items'][] = [
        '#type' => 'link',
        '#title' => 'Descargar para Excel',
        '#url' => Url::fromRoute('esn_viajes.lista_csv', ['node' => $node->id()]),
      ];
    }

    $form['personas'] = [
      '#type' => 'table',
      '#header' => ['N.º', 'Nombre', 'Correo', 'Se apuntó', 'Avisado', ''],
      '#empty' => 'Aún no se ha apuntado nadie.',
    ];
    $puesto = 0;
    foreach ($personas as $id => $persona) {
      $form['personas'][$id] = [
        'puesto' => ['#plain_text' => ++$puesto],
        'nombre' => ['#plain_text' => $persona->nombre],
        'correo' => [
          '#type' => 'link',
          '#title' => $persona->correo,
          '#url' => Url::fromUri('mailto:' . rawurlencode($persona->correo)),
        ],
        'apuntado' => ['#plain_text' => $fechas->format($persona->apuntado, 'custom', 'd/m/Y H:i', 'Europe/Madrid')],
        'avisado' => [
          '#type' => 'checkbox',
          '#title' => 'Avisado: ' . $persona->nombre,
          '#title_display' => 'invisible',
          '#default_value' => (bool) $persona->avisado,
        ],
        'quitar' => [
          '#type' => 'link',
          '#title' => 'Quitar',
          '#url' => Url::fromRoute('esn_viajes.lista_quitar', ['node' => $node->id(), 'persona' => $id]),
          '#attributes' => ['aria-label' => 'Quitar a ' . $persona->nombre],
        ],
      ];
    }
    if ($personas) {
      $form['actions'] = ['#type' => 'actions'];
      $form['actions']['guardar'] = ['#type' => 'submit', '#value' => 'Guardar los avisados', '#button_type' => 'primary'];
    }
    $form['nota'] = [
      '#markup' => '<p>Por orden de llegada. La web no avisa a nadie: escríbeles tú y marca «Avisado». La lista se borra sola ' . ESN_VIAJES_DIAS_LISTA . ' días después del viaje.</p>',
    ];
    return $form;
  }

  /**
   * {@inheritdoc}
   */
  public function submitForm(array &$form, FormStateInterface $form_state) {
    foreach ((array) $form_state->getValue('personas') as $id => $fila) {
      \Drupal::database()->update('esn_viajes_espera')
        ->fields(['avisado' => empty($fila['avisado']) ? 0 : 1])
        ->condition('id', $id)
        ->condition('nid', $form_state->get('nid'))
        ->execute();
    }
    $this->messenger()->addStatus('Guardado.');
  }

}
