<?php

namespace Drupal\esn_viajes\EventSubscriber;

use Symfony\Component\EventDispatcher\EventSubscriberInterface;
use Symfony\Component\HttpKernel\KernelEvents;

/**
 * Sigue mandando los avisos pendientes cuando alguien visita la web.
 *
 * Se hace al terminar la página, para que el visitante no espere. Sustituye a
 * una tarea programada en el servidor, que la cuenta de Plesk no permite crear.
 */
class AvisosPendientes implements EventSubscriberInterface {

  /**
   * Manda una tanda si ya toca.
   */
  public function alTerminar() {
    try {
      esn_viajes_mandar_si_toca();
    }
    catch (\Throwable $e) {
      \Drupal::logger('esn_viajes')->error('No se pudieron mandar los avisos pendientes: @error', ['@error' => $e->getMessage()]);
    }
  }

  /**
   * {@inheritdoc}
   */
  public static function getSubscribedEvents() {
    return [KernelEvents::TERMINATE => ['alTerminar', 50]];
  }

}
