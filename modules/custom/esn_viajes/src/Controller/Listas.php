<?php

namespace Drupal\esn_viajes\Controller;

use Drupal\Core\Controller\ControllerBase;
use Drupal\Core\Url;
use Drupal\node\Entity\Node;
use Drupal\node\NodeInterface;
use Symfony\Component\HttpFoundation\Response;

/**
 * Las listas de espera de todos los viajes y su descarga.
 */
class Listas extends ControllerBase {

  /**
   * Los viajes que no han pasado y los que tienen a alguien apuntado.
   */
  public function todas() {
    $cuantos = \Drupal::database()->query('SELECT nid, COUNT(*) FROM {esn_viajes_espera} GROUP BY nid')->fetchAllKeyed();
    $avisados = \Drupal::database()->query('SELECT nid, COUNT(*) FROM {esn_viajes_espera} WHERE avisado = 1 GROUP BY nid')->fetchAllKeyed();
    $avisos = \Drupal::database()->query('SELECT nid, COUNT(*) FROM {esn_viajes_avisos} GROUP BY nid')->fetchAllKeyed();
    $enviados = \Drupal::database()->query('SELECT nid, COUNT(*) FROM {esn_viajes_avisos} WHERE enviado > 0 GROUP BY nid')->fetchAllKeyed();
    $proximos = \Drupal::entityQuery('node')->accessCheck(TRUE)->condition('type', 'evento')->condition('field_fecha_del_evento', gmdate('Y-m-d\TH:i:s', strtotime('-1 day')), '>=')->execute();

    $viajes = [];
    foreach (Node::loadMultiple(array_unique(array_merge(array_keys($cuantos), array_keys($avisos), array_values($proximos)))) as $node) {
      $dias = esn_viajes_dias($node);
      $viajes[] = [$dias ? $dias[0]->getTimestamp() : 0, $node];
    }
    usort($viajes, function ($a, $b) {
      return $a[0] <=> $b[0];
    });

    $filas = [];
    foreach ($viajes as [$cuando, $node]) {
      $nid = $node->id();
      $filas[] = [
        $node->label(),
        $cuando ? \Drupal::service('date.formatter')->format($cuando, 'custom', 'd/m/Y', 'Europe/Madrid') : '',
        $this->enlace($node, 'esn_viajes.lista', 'Lista de espera', $cuantos[$nid] ?? 0, $avisados[$nid] ?? 0, 'avisados'),
        $this->enlace($node, 'esn_viajes.avisos', 'Avisos', $avisos[$nid] ?? 0, $enviados[$nid] ?? 0, 'enviados'),
      ];
    }
    return [
      '#cache' => ['max-age' => 0],
      'titulo' => ['#type' => 'html_tag', '#tag' => 'h2', '#value' => 'Listas de espera y avisos'],
      'tabla' => [
        '#type' => 'table',
        '#header' => ['Viaje', 'Fecha', 'Lista de espera', 'Quieren que les avisen'],
        '#rows' => $filas,
        '#empty' => 'No hay ningún viaje próximo.',
      ],
    ];
  }

  /**
   * «3 personas (1 avisados)», que lleva a su lista.
   */
  protected function enlace(NodeInterface $node, $ruta, $que, $total, $hechos, $hecho) {
    $texto = \Drupal::translation()->formatPlural($total, '1 persona', '@count personas') . ($hechos ? " ($hechos $hecho)" : '');
    return [
      'data' => [
        '#type' => 'link',
        '#title' => $texto,
        '#url' => Url::fromRoute($ruta, ['node' => $node->id()]),
        '#attributes' => ['aria-label' => "$que de " . $node->label() . ": $texto"],
      ],
    ];
  }

  /**
   * La lista en CSV: con punto y coma y BOM, que es como lo abre bien Excel.
   */
  public function descargar(NodeInterface $node) {
    $salida = fopen('php://temp', 'r+');
    fwrite($salida, "\xEF\xBB\xBF");
    fputcsv($salida, ['Nº', 'Nombre', 'Correo', 'Se apuntó', 'Avisado'], ';', '"', '');
    $puesto = 0;
    foreach (esn_viajes_apuntados($node->id()) as $persona) {
      fputcsv($salida, [
        ++$puesto,
        $this->celda($persona->nombre),
        $this->celda($persona->correo),
        \Drupal::service('date.formatter')->format($persona->apuntado, 'custom', 'd/m/Y H:i', 'Europe/Madrid'),
        $persona->avisado ? 'Sí' : 'No',
      ], ';', '"', '');
    }
    rewind($salida);
    return new Response(stream_get_contents($salida), 200, [
      'Content-Type' => 'text/csv; charset=utf-8',
      'Content-Disposition' => 'attachment; filename="lista-de-espera-' . $node->id() . '.csv"',
      'Cache-Control' => 'private, no-store',
    ]);
  }

  /**
   * Excel ejecuta como fórmula lo que empieza por estos signos.
   */
  protected function celda($texto) {
    return preg_match('/^[=+\-@\t\r]/', $texto) ? "'" . $texto : $texto;
  }

}
