<?php

namespace Drupal\esn_partners\Controller;

use Drupal\Core\Controller\ControllerBase;
use Drupal\Core\Url;

/**
 * Las propuestas recibidas, la última primero.
 */
class Propuestas extends ControllerBase {

  /**
   * La lista.
   */
  public function lista() {
    $propuestas = \Drupal::database()->select('esn_partners_propuestas', 'p')
      ->extend('Drupal\Core\Database\Query\PagerSelectExtender')
      ->limit(30)
      ->fields('p')
      ->orderBy('id', 'DESC')
      ->execute();
    $filas = [];
    foreach ($propuestas as $p) {
      $filas[] = [
        \Drupal::service('date.formatter')->format($p->recibida, 'custom', 'd/m/Y H:i', 'Europe/Madrid'),
        $p->empresa,
        ['data' => ['#plain_text' => implode(' · ', array_filter([$p->contacto, $p->correo, $p->telefono, $p->web], 'strlen'))]],
        ['data' => ['#type' => 'html_tag', '#tag' => 'div', '#value' => nl2br(htmlspecialchars($p->idea)), '#attributes' => ['style' => 'max-width: 60ch; overflow-wrap: anywhere']]],
        $p->enviada ? 'Enviado' : ($p->intentos < ESN_PARTNERS_INTENTOS ? 'Pendiente' : 'No ha salido'),
        ['data' => ['#type' => 'link', '#title' => 'Borrar', '#url' => Url::fromRoute('esn_partners.borrar', ['propuesta' => $p->id]), '#attributes' => ['aria-label' => 'Borrar la propuesta de ' . $p->empresa]]],
      ];
    }
    return [
      '#cache' => ['max-age' => 0],
      'titulo' => ['#type' => 'html_tag', '#tag' => 'h2', '#value' => 'Propuestas de partners'],
      'nota' => ['#type' => 'html_tag', '#tag' => 'p', '#value' => 'Cada una se manda sola a ' . ESN_PARTNERS_CORREO . '. Esto es una copia.'],
      'tabla' => [
        '#type' => 'table',
        '#header' => ['Recibida', 'Empresa o proyecto', 'Contacto', 'Propuesta', 'Correo', ''],
        '#rows' => $filas,
        '#empty' => 'Todavía no ha llegado ninguna propuesta.',
      ],
      'paginas' => ['#type' => 'pager'],
    ];
  }

}
