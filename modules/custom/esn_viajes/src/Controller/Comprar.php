<?php

namespace Drupal\esn_viajes\Controller;

use Drupal\Core\Cache\CacheableMetadata;
use Drupal\Core\Controller\ControllerBase;
use Drupal\Core\Routing\TrustedRedirectResponse;
use Drupal\Core\Url;
use Drupal\node\NodeInterface;

/**
 * El enlace de los correos: lleva a la compra que haya en ese momento.
 *
 * Así, si se corrige el enlace o se agota, los correos ya enviados siguen
 * valiendo.
 */
class Comprar extends ControllerBase {

  /**
   * A la compra o, si no está a la venta, al viaje en Eventos.
   */
  public function ir(NodeInterface $node) {
    $url = esn_viajes_a_la_venta($node)
      ? $node->get('field_enlace_eventup')->first()->getUrl()->setAbsolute()
      : Url::fromRoute('view.eventos_esn.page_1', [], ['absolute' => TRUE, 'fragment' => 'evento-' . $node->id()]);
    $respuesta = new TrustedRedirectResponse($url->toString(TRUE)->getGeneratedUrl());
    $respuesta->addCacheableDependency($node);
    $respuesta->addCacheableDependency((new CacheableMetadata())->setCacheMaxAge(0));
    return $respuesta;
  }

}
