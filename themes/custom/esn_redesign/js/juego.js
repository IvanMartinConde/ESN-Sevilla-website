/**
 * @file
 * «Silvio al vuelo» (/silvio-al-vuelo). El texto está en bloques/juego.html, el
 * aspecto en css/juego.css y todos los dibujos en images/juego/hoja.webp.
 *
 * Las medidas van en píxeles del dibujo (cada uno son varios de la pantalla), así
 * el juego es igual de difícil en un móvil que en un ordenador.
 */
(function () {
  'use strict';

  // Para hacerlo más fácil o más difícil.
  var GRAVEDAD = 640; // por segundo
  var IMPULSO = 208;
  var CAIDA = 270; // velocidad máxima cayendo
  var VELOCIDAD = [78, 108]; // al empezar y como mucho
  var HUECO = [84, 68]; // al empezar y como mínimo
  var HASTA = 30; // puntos con los que se llega a lo más difícil
  var DISTANCIA = 116; // entre un obstáculo y el siguiente
  var DESNIVEL = 58; // lo más que cambia la altura de un hueco a otro
  var PLAZA = 30; // puntos con los que Silvio deja Triana y llega a la plaza de toros
  var TARDE = 30; // puntos con los que atardece
  var NOCHE = 60; // puntos con los que se hace de noche
  var CAMBIO = 8; // segundos que tarda en cambiar la luz

  var PASO = 1 / 120;
  var SUELO = 36;
  var CLAVE = 'esn-silvio-record';
  var CLAVE_MUSICA = 'esn-silvio-musica';

  // Dónde está cada dibujo en la hoja: x, y, ancho, alto.
  var DIBUJOS = {
    silvio: [144, 0, 44, 40], // y los otros dos aleteos, debajo
    triana: [144, 122, 260, 70],
    plaza: [480, 0, 320, 82],
    suelo: [144, 196, 96, 36],
    sol: [480, 264, 40, 40],
    luna: [532, 264, 22, 22]
  };
  // Las torres, y las cajas con las que se choca: x, y, ancho (hasta abajo). Son
  // algo más pequeñas que el dibujo. «asoma» es lo menos que se ve de cada una.
  var TORRES = [
    // La Torre Pelli, la Giralda y Gambrinus, el señor de los barriles, con su jarra.
    {dibujo: [44, 0, 48, 400], cajas: [[7, 4, 34], [4, 40, 40]]},
    {dibujo: [0, 0, 40, 400], cajas: [[16, 9, 8], [10, 24, 20], [4, 37, 32]]},
    {dibujo: [408, 0, 64, 400], cajas: [[17, 7, 40], [8, 24, 48], [11, 62, 42]], asoma: 78}
  ];
  // Lo que cuelga arriba, por turnos: los farolillos, siempre encendidos, y las ramas de un
  // naranjo. Las cajas: medio ancho, y lo que les falta para llegar a la punta.
  var COLGANTES = [
    {dibujo: [96, 0, 44, 400], cajas: [[20, 4]], encendido: true},
    {dibujo: [804, 0, 44, 400], cajas: [[17, 24], [11, 4]]}
  ];
  // Por dónde se puede cortar Triana sin partir una casa ni el puente.
  var CORTES = [0, 18, 32, 52, 64, 86, 102, 122, 254];
  var NUBES = [[244, 196, 27, 10, 24, 20], [276, 196, 54, 20, 140, 48], [244, 196, 27, 10, 262, 14], [244, 196, 27, 10, 372, 62]];
  // La cabeza y el cuerpo de Silvio, desde su centro: x, y, ancho, alto.
  var CUERPO = [[0, -11, 14, 14], [-12, 2, 22, 9]];
  // De día, al atardecer y de noche: el cielo, de arriba abajo, y la luz que tiñe lo de
  // detrás (Triana, la plaza y las nubes), los obstáculos y el suelo. Silvio y los farolillos
  // no se tiñen: de noche parecen encendidos.
  var LUCES = [
    {cielo: ['#3fa9dc', '#5cbbe4', '#7fcceb', '#a6dcf0', '#cdeaf0', '#f3efd9', '#fbe3b4']},
    {cielo: ['#54569c', '#8463a6', '#b9719f', '#e38489', '#f6a176', '#fcc27a', '#ffe0a0'], detras: '#ffbfa0', torres: '#ffdcc6', ramas: '#ffe6d4', suelo: '#ffd0b0'},
    {cielo: ['#0c1030', '#111740', '#182150', '#202c62', '#2b3a74', '#384a86', '#485c96'], detras: '#4f5d9c', torres: '#8d97cc', ramas: '#bcc6ee', suelo: '#7480ba'}
  ];
  // Las ventanas y los faroles encendidos: de dónde están en la hoja a dónde van.
  var ENCENDIDO = [[480, 96, 320, 82, 480, 0], [480, 186, 260, 70, 144, 122]];

  /*
   * La música: el himno de Andalucía, solo la melodía, según la partitura oficial
   * de la Junta (subida a do) y algo más rápida. La toca el navegador con sonidos de
   * consola antigua: no hay ningún archivo.
   * Cada nota: tono y duración en golpes; el compás son cuatro. «-» es silencio.
   */
  var PULSO = 0.3; // segundos por golpe: más bajo, más deprisa
  var VOLUMEN = 0.15;
  // La bandera blanca y verde vuelve, tras siglos de guerra…
  var ESTROFA = ' E5 3 F5 1  A5 1 G5 2 F#5 1  G5 2 D5 3 - 1 A5 1 G5 1  F5 3 A5 1  B5 .5 A5 .5 G5 2 F5 1  G5 .5 F5 .5 E5 4 - 1 ';
  var COPLA = '- 2 C5 1 D5 1' + ESTROFA + 'C5 1 D5 1' + ESTROFA + '- 2'
    // ¡Andaluces, levantaos!
    + ' C5 4  G5 4  F5 2 G5 2  F5 4  E5 4  C5 4  G5 4  F5 2 A5 4 G5 1 F5 1  E5 4'
    // ¡Pedid tierra y libertad!
    + ' E5 3 D5 1  E5 2 F5 2  A5 4  B5 1 A5 1 G5 1 F#5 1  G5 4'
    // ¡Sean por Andalucía libre, España y la Humanidad!
    + ' G5 3 A5 1  B5 1 A5 1 G5 3 G5 1 F5 1 F5 1  G5 1 F5 1 E5 4 G5 2  G5 1 F5 1 E5 2  E5 3 D5 1  D5 3 C5 1  C5 4';
  // Un acorde cada dos golpes: el bajo y las tres notas que le contestan.
  var ACORDES = {
    C: ['C3', 'C4', 'E4', 'G4'], D: ['D3', 'D4', 'F#4', 'A4'], Dm: ['D3', 'D4', 'F4', 'A4'], E: ['E2', 'B3', 'E4', 'G#4'],
    F: ['F2', 'C4', 'F4', 'A4'], G: ['G2', 'B3', 'D4', 'G4'], G7: ['G2', 'B3', 'D4', 'F4'], Am: ['A2', 'C4', 'E4', 'A4']
  };
  var ARMONIA = 'C C  C C C D G G G G F F G G C C C C  C C C D G G G G F F G G C C C G'
    // El estribillo lleva los acordes de las grabaciones oficiales de la Junta.
    + '  C C C C G7 C F G7 C C C C C C F Am Dm G7 E E'
    + '  C C C F Am Am D D G G'
    + '  C G Am G7 C G7 G7 C Am G G7 C C Dm G G7 C C';
  var REDOBLE = 64; // el golpe en que entra la caja, justo antes de «¡Andaluces…!»
  // La percusión: filtro, frecuencia y segundos.
  var GOLPES = {caja: ['bandpass', 1700, 0.09], plato: ['highpass', 7000, 0.03]};

  function tono(nota) {
    var p = /^([A-G])(#?)(\d)$/.exec(nota);
    return 440 * Math.pow(2, ({C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2}[p[1]] + (p[2] ? 1 : 0) + (p[3] - 4) * 12) / 12);
  }

  function Musica() {
    var Contexto = window.AudioContext || window.webkitAudioContext;
    var audio = null;
    var salida = null;
    var ondas = {};
    var ruido = null;
    var cola = []; // las notas de la vuelta: cuándo, qué
    var largo = 0;
    var siguiente = 0;
    var origen = 0;
    var sonando = false;
    var enPausa = false;

    // Onda cuadrada estrecha, la de las consolas de 8 bits.
    function onda(ciclo) {
      var n = 24;
      var real = new Float32Array(n);
      var imag = new Float32Array(n);
      for (var i = 1; i < n; i++) {
        real[i] = 2 / (i * Math.PI) * Math.sin(i * Math.PI * ciclo);
      }
      return audio.createPeriodicWave(real, imag);
    }

    function escribir() {
      // Dos vueltas: en la segunda, con otra voz por encima.
      [0, 1].forEach(function (vuelta) {
        var inicio = largo;
        var datos = COPLA.split(/\s+/);
        for (var i = 0; i < datos.length; i += 2) {
          var dura = Number(datos[i + 1]);
          if (datos[i] !== '-') {
            cola.push({t: largo, tipo: 'voz', f: tono(datos[i]), d: dura});
            if (vuelta) { cola.push({t: largo, tipo: 'eco', f: tono(datos[i]) * 2, d: dura}); }
          }
          largo += dura;
        }
        ARMONIA.split(/\s+/).forEach(function (nombre, c) {
          var a = ACORDES[nombre];
          var b = inicio + c * 2;
          cola.push({t: b, tipo: 'bajo', f: tono(a[0]), d: 0.9}, {t: b + 1, tipo: 'bajo', f: tono(a[0]) * 2, d: 0.45});
          // Marcha de consola: el acorde deshecho, y caja y platillo.
          [1, 2, 3, 2].forEach(function (x, n) {
            cola.push({t: b + n / 2, tipo: 'arpegio', f: tono(a[x]), d: 0.45}, {t: b + n / 2, tipo: 'plato', d: n % 2 ? 0.5 : 0.3});
          });
          cola.push({t: b + 1, tipo: 'caja', d: 0.8});
          if (c % 8 === 7) { cola.push({t: b + 1.5, tipo: 'caja', d: 0.5}, {t: b + 1.75, tipo: 'caja', d: 0.6}); }
        });
        [0, 0.5, 2, 2.25, 2.5, 2.75, 3.25, 3.5, 3.75].forEach(function (x) {
          cola.push({t: inicio + REDOBLE + x, tipo: 'caja', d: 0.4 + x / 8});
        });
      });
      cola.sort(function (a, b) { return a.t - b.t; });
    }

    function montar() {
      audio = new Contexto();
      salida = audio.createGain();
      salida.gain.value = 0;
      salida.connect(audio.destination);
      ondas.voz = onda(0.25);
      ondas.eco = onda(0.125);
      ondas.arpegio = onda(0.5);
      ruido = audio.createBuffer(1, Math.round(audio.sampleRate * 0.1), audio.sampleRate);
      var datos = ruido.getChannelData(0);
      for (var i = 0; i < datos.length; i++) {
        datos[i] = Math.random() * 2 - 1;
      }
      escribir();
    }

    function tocar(n, cuando) {
      var g = audio.createGain();
      var fuente;
      var fin;
      g.connect(salida);
      var golpe = GOLPES[n.tipo];
      if (golpe) {
        fuente = audio.createBufferSource();
        fuente.buffer = ruido;
        var filtro = audio.createBiquadFilter();
        filtro.type = golpe[0];
        filtro.frequency.value = golpe[1];
        fuente.connect(filtro);
        filtro.connect(g);
        fin = cuando + golpe[2];
        g.gain.setValueAtTime(0.7 * n.d, cuando);
        g.gain.exponentialRampToValueAtTime(0.01, fin);
      }
      else {
        var fuerza = {voz: 0.8, eco: 0.2, arpegio: 0.13, bajo: 0.9}[n.tipo];
        fuente = audio.createOscillator();
        if (n.tipo === 'bajo') { fuente.type = 'triangle'; }
        else { fuente.setPeriodicWave(ondas[n.tipo]); }
        fuente.frequency.value = n.f;
        fuente.connect(g);
        fin = cuando + n.d * PULSO * 0.92;
        g.gain.setValueAtTime(0, cuando);
        g.gain.linearRampToValueAtTime(fuerza, cuando + 0.006);
        // Las largas se sostienen: es un himno.
        g.gain.linearRampToValueAtTime(fuerza * 0.6, cuando + Math.min(0.12, (fin - cuando) / 2));
        g.gain.linearRampToValueAtTime(fuerza * 0.5, fin - 0.03);
        g.gain.linearRampToValueAtTime(0, fin);
      }
      fuente.start(cuando);
      fuente.stop(fin + 0.02);
      fuente.onended = function () { g.disconnect(); };
    }

    return {
      // Abrir el sonido tarda: se hace antes de jugar para que la partida no empiece con un parón.
      preparar: function () {
        if (audio || !Contexto) { return; }
        try { montar(); }
        catch (error) { Contexto = null; }
      },
      // Siempre desde el principio; hay que llamarla dentro de un clic o una tecla.
      empezar: function () {
        this.preparar();
        if (!audio) { return; }
        // Lo que quedara por sonar de la partida anterior se calla con su salida.
        salida.disconnect();
        salida = audio.createGain();
        salida.gain.value = VOLUMEN;
        salida.connect(audio.destination);
        audio.resume();
        enPausa = false;
        siguiente = 0;
        origen = audio.currentTime + 0.08;
        sonando = true;
      },
      // En cada imagen del juego: deja preparadas las notas del próximo cuarto de segundo.
      seguir: function () {
        if (!sonando) { return; }
        var hasta = audio.currentTime + 0.25;
        for (;;) {
          var n = cola[siguiente % cola.length];
          var cuando = origen + (n.t + Math.floor(siguiente / cola.length) * largo) * PULSO;
          if (cuando > hasta) { break; }
          // Tras un tirón, las que ya han pasado no se tocan todas de golpe.
          if (cuando > audio.currentTime - 0.03) { tocar(n, Math.max(cuando, audio.currentTime)); }
          siguiente++;
        }
      },
      callar: function () {
        if (!sonando) { return; }
        sonando = false;
        salida.gain.setTargetAtTime(0, audio.currentTime, 0.05);
      },
      // El juego se queda quieto (otra pestaña, más abajo en la página): la música también.
      pausa: function (si) {
        // Se pregunta en cada imagen: solo se da la orden cuando cambia.
        if (audio && sonando && si !== enPausa) {
          enPausa = si;
          audio[si ? 'suspend' : 'resume']();
        }
      },
      suena: function () { return sonando; }
    };
  }

  function init() {
    var juego = document.querySelector('.esn-juego');
    var lienzo = juego && juego.querySelector('.esn-juego__lienzo');
    var tinta = lienzo && lienzo.getContext && lienzo.getContext('2d', {alpha: false});
    if (!tinta) {
      return;
    }
    function pieza(nombre) {
      return juego.querySelector('.esn-juego__' + nombre);
    }
    var barra = document.querySelector('#header');
    var boton = pieza('sonido');
    var musica = Musica();
    var conMusica = leer(CLAVE_MUSICA) !== 'no';
    var inicio = pieza('inicio');
    var fin = pieza('fin');
    var otra = pieza('otra');
    var marcador = pieza('puntos');
    // Se cambia solo el número: rehacer el texto obliga a revisar los estilos de la página en cada punto.
    marcador.textContent = '0';
    var cifra = marcador.firstChild;
    var frases = Array.prototype.map.call(pieza('frases').children, function (li) { return li.textContent; });
    var calma = window.matchMedia('(prefers-reduced-motion: reduce)');

    var hoja = new Image();
    var cielos = LUCES.map(function () { return document.createElement('canvas'); });
    var hojas = [hoja]; // la misma hoja con la luz de cada momento
    var girados = {};
    var ancho = 0;
    var alto = 0;
    var techo = 0; // hasta dónde se puede subir
    var bajoBarra = 0;
    var k = 1; // píxeles del lienzo por cada píxel del dibujo

    var estado = 'inicio'; // inicio, jugando, cayendo, fin
    var recorrido = 0; // lo que ha avanzado el suelo
    var fondo = 0; // lo que ha avanzado lo de detrás, más despacio
    var prisa = 0;
    var orilla = Infinity; // dónde acaba Triana y empieza la plaza de toros
    var luz = 0; // 0 de día, 1 al atardecer, 2 de noche
    var poniente = 0; // de 0 a 1, lo que ha bajado el sol
    var x = 0;
    var y = 0;
    var vy = 0;
    var aleteo = 1; // segundos desde el último impulso
    var reloj = 0;
    var puntos = 0;
    var obstaculos = [];
    var turno = 0;
    var resto = 0; // el tiempo que falta por avanzar: menos de un paso
    var parado = 0; // cuándo ha terminado la partida
    var bolsa = [];
    var ultimaFrase = '';
    var record = parseInt(leer(CLAVE), 10) || 0;

    // Sin permiso para guardar, el récord y la música solo duran esta visita.
    function leer(clave) {
      try { return localStorage.getItem(clave); }
      catch (error) { return null; }
    }

    function guardar(clave, valor) {
      try { localStorage.setItem(clave, valor); }
      catch (error) { /* nada */ }
    }

    /* ---------- Tamaño ---------- */
    function medir() {
      var caja = juego.getBoundingClientRect();
      if (!caja.width || !caja.height) {
        return;
      }
      var densidad = Math.min(window.devicePixelRatio || 1, 2);
      var altoBarra = barra ? barra.offsetHeight : 0;
      var escala = Math.max(Math.min(caja.height / 210, caja.width / 150), caja.height / 380);
      juego.style.setProperty('--barra', altoBarra + 'px');
      k = Math.max(1, Math.round(escala * densidad));
      var antes = alto;
      ancho = Math.ceil(caja.width * densidad / k);
      alto = Math.ceil(caja.height * densidad / k);
      bajoBarra = Math.ceil(altoBarra * densidad / k);
      lienzo.width = Math.round(caja.width * densidad);
      lienzo.height = Math.round(caja.height * densidad);
      pintarCielo();
      if (estado === 'inicio') {
        x = ancho / 2;
        y = alturaDeInicio();
      }
      else if (antes && antes !== alto) {
        // Si se gira el móvil a media partida, todo guarda su altura sobre el suelo.
        y += alto - antes;
        obstaculos.forEach(function (o) { o.arriba += alto - antes; });
      }
      pintar();
    }

    function alturaDeInicio() {
      return bajoBarra + (alto - SUELO - bajoBarra) * 0.58;
    }

    // De franja a franja, con los puntos de una mezclados con los de la siguiente.
    function pintarCielo() {
      cielos.forEach(function (cielo, momento) {
        cielo.width = Math.max(2, ancho);
        cielo.height = Math.max(1, alto - SUELO);
        var c = cielo.getContext('2d');
        var colores = LUCES[momento].cielo.map(function (color) { return parseInt(color.slice(1), 16); });
        var dibujo = c.createImageData(cielo.width, cielo.height);
        for (var i = 0, fila = 0; fila < cielo.height; fila++) {
          var v = fila / cielo.height * (colores.length - 1);
          for (var col = 0; col < cielo.width; col++, i += 4) {
            var mezcla = v % 1 < 0.5 + ((col + fila) % 2 ? 0.125 : -0.125) ? 0 : 1;
            var color = colores[Math.min(colores.length - 1, Math.floor(v) + mezcla)];
            dibujo.data[i] = color >> 16;
            dibujo.data[i + 1] = color >> 8 & 255;
            dibujo.data[i + 2] = color & 255;
            dibujo.data[i + 3] = 255;
          }
        }
        c.putImageData(dibujo, 0, 0);
        if (momento === 2) { estrellas(c, cielo.width, cielo.height * 0.7); }
      });
    }

    // Repartidas sin que se junten, y siempre en el mismo sitio.
    function estrellas(c, w, h) {
      for (var i = 0; i < w * h / 420; i++) {
        c.fillStyle = i % 4 ? '#8e9ccf' : '#f6f1dc';
        c.fillRect(Math.floor(i * 0.7549 % 1 * w), Math.floor(i * 0.5698 % 1 * h), 1, 1);
      }
    }

    // La hoja con la luz del atardecer o de la noche. Se hace una vez.
    function conLuz(momento) {
      if (!hojas[momento]) {
        var c = hojas[momento] = document.createElement('canvas');
        c.width = hoja.naturalWidth;
        c.height = hoja.naturalHeight;
        var t = c.getContext('2d');
        var l = LUCES[momento];
        t.drawImage(hoja, 0, 0);
        t.globalCompositeOperation = 'multiply';
        t.fillStyle = l.detras;
        t.fillRect(0, 0, c.width, c.height);
        // Lo que no es de detrás se vuelve a poner con su color.
        [[DIBUJOS.suelo, l.suelo], [COLGANTES[1].dibujo, l.ramas]].concat(TORRES.map(function (o) { return [o.dibujo, l.torres]; })).forEach(function (p) {
          var d = p[0];
          t.globalCompositeOperation = 'source-over';
          t.drawImage(hoja, d[0], d[1], d[2], d[3], d[0], d[1], d[2], d[3]);
          t.globalCompositeOperation = 'multiply';
          t.fillStyle = p[1];
          t.fillRect(d[0], d[1], d[2], d[3]);
        });
        // Teñir rellena también lo transparente: se recorta con la hoja.
        t.globalCompositeOperation = 'destination-in';
        t.drawImage(hoja, 0, 0);
        t.globalCompositeOperation = 'source-over';
        if (momento === 2) {
          ENCENDIDO.forEach(function (e) { t.drawImage(hoja, e[0], e[1], e[2], e[3], e[4], e[5], e[2], e[3]); });
        }
      }
      return hojas[momento];
    }

    /* ---------- Dibujo ---------- */
    function redondo(n) {
      return Math.round(n * k) / k;
    }

    // Mientras cambia la luz se dibuja dos veces: con la de antes y, encima, la que llega.
    function aLuz(dibujar) {
      var momento = Math.floor(luz);
      dibujar(momento);
      if (luz > momento) {
        tinta.globalAlpha = luz - momento;
        dibujar(momento + 1);
        tinta.globalAlpha = 1;
      }
    }

    function poner(d, dx, dy, altura, anchura) {
      var h = Math.min(altura === undefined ? d[3] : altura, d[3]);
      var w = Math.min(anchura === undefined ? d[2] : anchura, d[2]);
      if (h > 0 && w > 0 && dx < ancho && dx + w > 0) {
        aLuz(function (momento) {
          tinta.drawImage(conLuz(momento), d[0], d[1], w, h, redondo(dx), redondo(dy), w, h);
        });
      }
    }

    // El sol se va poniendo y la luna sale.
    function astro(d, donde, altura, fuerza) {
      if (fuerza > 0) {
        tinta.globalAlpha = fuerza;
        tinta.drawImage(hoja, d[0], d[1], d[2], d[3], redondo(ancho * donde - d[2] / 2), redondo(altura - d[3] / 2), d[2], d[3]);
        tinta.globalAlpha = 1;
      }
    }

    // Silvio girado, guardado para no girarlo en cada imagen y que siga a cuadros.
    function silvio(cuadro, giro) {
      var clave = cuadro + '/' + giro;
      if (!girados[clave]) {
        var d = DIBUJOS.silvio;
        var c = girados[clave] = document.createElement('canvas');
        c.width = c.height = 60;
        var t = c.getContext('2d');
        t.imageSmoothingEnabled = false;
        t.translate(30, 30);
        t.rotate(giro * Math.PI / 180);
        t.drawImage(hoja, d[0], d[1] + cuadro * d[3], d[2], d[3], -d[2] / 2, -d[3] / 2, d[2], d[3]);
      }
      return girados[clave];
    }

    // El juego avanza a pasos fijos y la pantalla va a los suyos (60, 90, 144 veces por
    // segundo): se dibuja lo que falta hasta el paso siguiente, para que no vaya a tirones.
    function pintar() {
      if (!hoja.naturalWidth || !ancho) {
        return;
      }
      var suelo = alto - SUELO;
      var volando = estado === 'jugando';
      var pico = volando ? dificultad(VELOCIDAD) * resto : estado === 'inicio' ? 30 * resto : 0;
      var suelto = recorrido + pico;
      var lejos = fondo + pico * (0.3 + prisa);
      var altura = y + (volando ? vy * resto : 0);
      tinta.setTransform(k, 0, 0, k, 0, 0);
      tinta.imageSmoothingEnabled = false;
      aLuz(function (momento) { tinta.drawImage(cielos[momento], 0, 0); });
      // Al anochecer acaba de esconderse detrás de las casas antes de apagarse.
      var hundido = Math.max(0, luz - 1);
      astro(DIBUJOS.sol, 0.7, suelo * (0.4 + 0.34 * poniente) + 130 * hundido, Math.min(luz, 1, 2 - hundido * 4));
      astro(DIBUJOS.luna, 0.78, suelo * (0.56 - 0.28 * (luz - 1)), luz - 1);
      var vuelta = Math.max(ancho + 60, 440);
      NUBES.forEach(function (n) {
        poner(n, ((n[4] - suelto * 0.12) % vuelta + vuelta) % vuelta - 56, bajoBarra + n[5]);
      });
      var t = DIBUJOS.triana;
      var corte = orilla - lejos;
      for (var a = -(lejos % t[2]); a < Math.min(ancho, corte); a += t[2]) {
        poner(t, a, suelo - t[3], undefined, corte - a);
      }
      var m = DIBUJOS.plaza;
      for (var e = corte < 0 ? corte % m[2] : corte; e < ancho; e += m[2]) {
        poner(m, e, suelo - m[3]);
      }
      obstaculos.forEach(function (o) {
        var f = o.colgante.dibujo;
        var ox = o.x - pico;
        if (ox > ancho + 40) { return; }
        // Como cuelgan, se usa el final de la tira.
        var tira = function (momento) {
          tinta.drawImage(conLuz(momento), f[0], f[1] + f[3] - o.arriba, f[2], o.arriba, redondo(ox - f[2] / 2), 0, f[2], o.arriba);
        };
        if (o.colgante.encendido) { tira(0); }
        else { aLuz(tira); }
        poner(o.torre.dibujo, ox - o.torre.dibujo[2] / 2, o.arriba + o.hueco, suelo - o.arriba - o.hueco);
      });
      var s = DIBUJOS.suelo;
      for (var b = -(suelto % s[2]); b < ancho; b += s[2]) {
        poner(s, b, suelo);
      }
      var cuadro = aleteo < 0.07 ? 0 : aleteo < 0.13 ? 1 : aleteo < 0.22 ? 2 : 1;
      var giro = estado === 'inicio' ? 0 : Math.max(-20, Math.min(estado === 'cayendo' || estado === 'fin' ? 70 : 32, (vy - 40) * 0.16));
      tinta.drawImage(silvio(cuadro, Math.round(giro / 5) * 5), redondo(x - 30), redondo(altura - 30));
    }

    /* ---------- Partida ---------- */
    function dificultad(valores) {
      return valores[0] + (valores[1] - valores[0]) * Math.min(1, puntos / HASTA);
    }

    // La plaza entra por la derecha, por el primer sitio en que Triana se puede cortar.
    function llegada() {
      var largo = DIBUJOS.triana[2];
      var borde = fondo + ancho;
      var vuelta = Math.floor(borde / largo) * largo;
      var corte = CORTES.filter(function (c) { return vuelta + c >= borde; })[0];
      return vuelta + (corte === undefined ? largo : corte);
    }

    // Los que salen por la izquierda vuelven a entrar por la derecha.
    function colocar(o, donde, anterior) {
      // Siempre por orden.
      o.colgante = COLGANTES[turno % COLGANTES.length];
      o.torre = TORRES[turno++ % TORRES.length];
      var hueco = Math.round(dificultad(HUECO));
      var minimo = techo + (o.torre.asoma ? 12 : 22); // para que se le vea siempre un barril
      var maximo = Math.max(minimo, alto - SUELO - hueco - (o.torre.asoma || 26));
      if (anterior !== undefined) {
        minimo = Math.max(minimo, anterior - DESNIVEL);
        maximo = Math.max(minimo, Math.min(maximo, anterior + DESNIVEL));
      }
      o.x = donde;
      o.hueco = hueco;
      o.arriba = Math.round(minimo + Math.random() * (maximo - minimo));
      o.pasado = false;
      return o;
    }

    function empezar() {
      estado = 'jugando';
      puntos = 0;
      luz = 0;
      poniente = 0;
      orilla = Infinity;
      cifra.data = '0';
      marcador.hidden = false;
      inicio.hidden = true;
      fin.hidden = true;
      if (conMusica) { musica.empezar(); }
      if (juego.contains(document.activeElement)) {
        document.activeElement.blur();
      }
      y = Math.min(y, alturaDeInicio());
      var cuantos = Math.ceil(ancho / DISTANCIA) + 2;
      obstaculos = [];
      turno = 0;
      for (var i = 0; i < cuantos; i++) {
        obstaculos.push(colocar({}, Math.max(ancho, 220) + 40 + i * DISTANCIA, i ? obstaculos[i - 1].arriba : undefined));
      }
      impulsar();
      arrancar();
    }

    function impulsar() {
      vy = -IMPULSO;
      aleteo = 0;
    }

    function choca() {
      if (y + 11 >= alto - SUELO) {
        return true;
      }
      return obstaculos.some(function (o) {
        if (Math.abs(o.x - x) > 48) {
          return false;
        }
        return CUERPO.some(function (c) {
          var l = x + c[0];
          var t = y + c[1];
          if (o.colgante.cajas.some(function (b) { return l + c[2] > o.x - b[0] && l < o.x + b[0] && t < o.arriba - b[1]; })) {
            return true;
          }
          return o.torre.cajas.some(function (b) {
            var bl = o.x - o.torre.dibujo[2] / 2 + b[0];
            return l + c[2] > bl && l < bl + b[2] && t + c[3] > o.arriba + o.hueco + b[1];
          });
        });
      });
    }

    function perder() {
      estado = 'cayendo';
      musica.callar();
      aleteo = 1;
      vy = Math.min(vy, -90);
      if (puntos > record) {
        record = puntos;
        guardar(CLAVE, String(record));
      }
    }

    // Todas las frases salen antes de que se repita una, y nunca dos veces seguidas.
    function fraseNueva() {
      if (!bolsa.length) {
        bolsa = frases.slice();
      }
      var posibles = bolsa.filter(function (f) { return f !== ultimaFrase; });
      posibles = posibles.length ? posibles : bolsa;
      ultimaFrase = posibles[Math.floor(Math.random() * posibles.length)] || '';
      bolsa.splice(bolsa.indexOf(ultimaFrase), 1);
      return ultimaFrase;
    }

    function terminar() {
      estado = 'fin';
      parado = performance.now();
      pieza('frase').textContent = fraseNueva();
      pieza('total').textContent = puntos;
      pieza('record').textContent = record;
      marcador.hidden = true;
      fin.hidden = false;
      otra.focus({preventScroll: true});
    }

    function avanzar(dt) {
      reloj += dt;
      aleteo += dt;
      if (estado === 'inicio') {
        recorrido += 30 * dt;
        fondo += 9 * dt;
        y = alturaDeInicio() + Math.sin(reloj * 3) * 4;
        if (aleteo > 0.6) {
          aleteo = 0;
        }
        return;
      }
      vy = Math.min(CAIDA, vy + GRAVEDAD * dt);
      y += vy * dt;
      if (estado === 'cayendo') {
        if (y >= alto - SUELO - 12) {
          y = alto - SUELO - 12;
          terminar();
        }
        return;
      }
      if (y < techo + 14) {
        y = techo + 14;
        vy = Math.max(vy, 0);
      }
      var trecho = dificultad(VELOCIDAD) * dt;
      recorrido += trecho;
      if (puntos >= PLAZA && orilla === Infinity) {
        orilla = llegada();
      }
      luz = Math.min(puntos >= NOCHE ? 2 : puntos >= TARDE ? 1 : 0, luz + dt / CAMBIO);
      poniente += (Math.max(0, Math.min(1, (puntos - TARDE) / (NOCHE - TARDE))) - poniente) * Math.min(1, dt);
      // Al cambiar de orilla lo de detrás corre más, para que la plaza no tarde en llegar.
      prisa += ((orilla < Infinity && orilla - fondo > 30 ? 0.6 : 0) - prisa) * Math.min(1, dt * 3);
      fondo += trecho * (0.3 + prisa);
      x += (Math.min(ancho * 0.27, 110) - x) * Math.min(1, dt * 4);
      obstaculos.forEach(function (o) {
        o.x -= trecho;
        if (!o.pasado && o.x < x) {
          o.pasado = true;
          puntos++;
          cifra.data = puntos;
        }
      });
      if (obstaculos[0].x < -30) {
        var ultimo = obstaculos[obstaculos.length - 1];
        obstaculos.push(colocar(obstaculos.shift(), ultimo.x + DISTANCIA, ultimo.arriba));
      }
      if (choca()) {
        perder();
      }
    }

    /* ---------- Reloj: solo corre con el juego a la vista ---------- */
    var cuadro = null;
    var antes = 0;
    var aLaVista = true;

    function tic(ahora) {
      cuadro = null;
      // Tras un tirón o al volver a la pestaña se sigue donde estaba, sin saltos.
      resto += Math.min(0.05, antes ? (ahora - antes) / 1000 : 0);
      antes = ahora;
      while (resto >= PASO) {
        resto -= PASO;
        avanzar(PASO);
        if (estado === 'fin') { break; }
      }
      musica.seguir();
      pintar();
      arrancar();
    }

    function arrancar() {
      // La barra de la web se va mientras se juega, y vuelve si el juego queda fuera de la vista.
      juego.classList.toggle('is-jugando', aLaVista && (estado === 'jugando' || estado === 'cayendo'));
      musica.pausa(!aLaVista || document.hidden);
      var quieto = estado === 'fin' || (estado === 'inicio' && calma.matches);
      if (cuadro || !aLaVista || document.hidden || quieto) {
        if (!cuadro) { antes = 0; resto = 0; }
        return;
      }
      cuadro = window.requestAnimationFrame(tic);
    }

    // Lo que tarda se hace mientras se lee la pantalla de inicio, no al empezar a volar.
    function calentar() {
      if (conMusica) { musica.preparar(); }
      for (var giro = -20; giro <= 70; giro += 5) {
        silvio(0, giro);
        silvio(1, giro);
        silvio(2, giro);
      }
      conLuz(1);
      conLuz(2);
    }

    /* ---------- Clic, toque y teclado ---------- */
    function pulsar() {
      if (estado === 'jugando') {
        impulsar();
      }
      else if (estado === 'inicio' || (estado === 'fin' && performance.now() - parado > 350)) {
        // Los 350 ms son para no empezar otra con el último clic de la anterior.
        empezar();
      }
    }

    function pintarBoton() {
      boton.setAttribute('aria-pressed', String(conMusica));
    }
    pintarBoton();
    boton.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
    boton.addEventListener('click', function (e) {
      e.stopPropagation(); // que no cuente como un aleteo
      conMusica = !conMusica;
      guardar(CLAVE_MUSICA, conMusica ? 'si' : 'no');
      pintarBoton();
      if (!conMusica) { musica.callar(); }
      else if (estado === 'jugando') { musica.empezar(); }
      if (estado === 'jugando') { boton.blur(); }
    });

    // Volando manda el dedo al tocar; para empezar, el toque entero: así se puede
    // bajar por la página sin que empiece la partida.
    var yaVolaba = false;
    juego.addEventListener('pointerdown', function (e) {
      yaVolaba = estado === 'jugando' || estado === 'cayendo';
      if (estado === 'jugando' && e.button === 0) {
        e.preventDefault();
        impulsar();
      }
    });
    juego.addEventListener('click', function (e) {
      // Con el teclado, el clic del botón llega sin haber pulsado antes.
      if (!yaVolaba || e.detail === 0) {
        pulsar();
      }
    });
    juego.addEventListener('contextmenu', function (e) {
      if (estado === 'jugando') { e.preventDefault(); }
    });
    document.addEventListener('keydown', function (e) {
      if ((e.key !== ' ' && e.key !== 'ArrowUp') || e.ctrlKey || e.metaKey || e.altKey) {
        return;
      }
      var foco = document.activeElement;
      if (foco === boton && estado !== 'jugando') {
        return;
      }
      if (!aLaVista || (foco && foco !== document.body && !juego.contains(foco))) {
        return;
      }
      if (e.key === 'ArrowUp' && estado !== 'jugando') {
        return;
      }
      e.preventDefault();
      if (!e.repeat) { pulsar(); }
    });
    // El espacio ya se ha atendido al pulsarlo: que no pulse además el botón.
    juego.addEventListener('keyup', function (e) {
      if (e.key === ' ' && e.target !== boton) { e.preventDefault(); }
    });

    document.addEventListener('visibilitychange', arrancar);
    calma.addEventListener('change', arrancar);
    new IntersectionObserver(function (entradas) {
      aLaVista = entradas[entradas.length - 1].isIntersecting;
      arrancar();
    }, {threshold: 0.35}).observe(juego);
    new ResizeObserver(medir).observe(juego);

    hoja.onload = function () {
      medir();
      juego.classList.add('is-lista');
      arrancar();
      (window.requestIdleCallback || window.setTimeout)(calentar);
    };
    hoja.src = 'themes/custom/esn_redesign/images/juego/hoja.webp?4'; // cambiar el número al cambiar la hoja
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  }
  else {
    init();
  }
})();
