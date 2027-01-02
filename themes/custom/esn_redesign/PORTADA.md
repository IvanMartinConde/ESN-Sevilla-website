# Portada: pasos en producción

El diseño de las secciones nuevas de la portada está en el tema
(`css/portada.css`) y se despliega con el código. El **contenido** de cada
sección es un bloque de Drupal, así que hay que crearlo a mano en el panel de
producción después de desplegar.

El HTML de cada bloque está en `bloques/`. Si se cambia el texto en Drupal,
conviene actualizar también ese archivo para que no se pierda la referencia.

## Orden de la región Highlighted

1. Vídeo de la portada
2. Destacado del mes
3. Pack ESNcard
4. Viajes con ESN
5. Acabas de llegar
6. Cabecera («ESN Sevilla»)

El fondo es el cielo de Sevilla del amanecer (próximos eventos) a la noche
(«Dónde estamos»), con un dibujo en cada sección: Silvio en avioneta con la
bufanda al viento sobre los próximos eventos (`css/entrada.css`), Silvio
corriendo por el puente de Triana, la Giralda repicando junto a la Catedral, la
Plaza de España con su fuente y dos barcas remando (en la blanca, Silvio), y dos flamencas bailando una
sevillana delante del sol. Está en `css/fondos.css`, los dibujos en
`images/cielo/` y la entrada suave en `initEntradas()` de `js/custom.js`. Se
aplica solo, sin tocar nada en Drupal, pero depende de este orden: cada sección
empieza con el color en el que acaba la anterior.

## Vídeo de la portada y barra

Es lo primero que se ve. El estilo está en `css/video.css` y el funcionamiento
en `js/video.js`; el contenido es un bloque.

**En producción:**

1. Subir el código (con el vídeo y las fotos de `images/video/`).
2. Biblioteca de bloques personalizados → Añadir bloque básico → descripción
   «Vídeo de la portada», formato *Full HTML*, abrir *Código fuente* y pegar
   `bloques/video-portada.html`.
3. Colocarlo en la región **Highlighted**, el primero, con el título oculto y
   visible solo en `<front>`.
4. Vaciar la caché.

Hasta que no se crea el bloque, la portada empieza por la sección siguiente, con
la barra clara encima.

**El vídeo** es un MP4 propio, no el de YouTube (saldrían encima sus botones y
habría que esperar a que se acepten las cookies). Se indica en la primera línea
del bloque: `<section class="esn-video" data-video="themes/custom/…/sevilla-60s.mp4"
data-video-movil="…/sevilla-60s-movil.mp4">`. Sin esos datos se ve solo la foto, sin
botones. Arranca en silencio, que es lo único que permiten los navegadores; con
«reducir movimiento» o el ahorro de datos espera a que se pulse el botón, y se
para al bajar. Es un minuto del aftermovie de Sevilla 2024: la fiesta en la calle
(de 0:08 a 0:50) y el flamenco (de 1:33 a 1:50), a 1080p y, para el móvil, a 720p;
las dos fotos son de ese mismo vídeo. Para cambiarlo: los dos vídeos, las dos fotos, el título, el texto y
el enlace.

**El botón «¿Acabas de llegar?»** baja a los tres pasos (`#esn-pasos-titulo`, el
título de ese bloque). Está en el mismo bloque del vídeo.

**La barra** es la misma en toda la web (`css/barra.css` y `js/barra.js`) y
acompaña al bajar. Encima del vídeo es transparente; en lo demás es un cristal
claro u oscuro según lo que tiene debajo: las secciones que pueden ser oscuras
están en `CANDIDATAS`, al principio de `js/barra.js`. Si se añade una, hay que
ponerla ahí.

**Las nubes** del pie del vídeo (`css/nubes.css`, `js/nubes.js` e imágenes en
`images/nubes/`) salen solas, sin tocar los bloques. Al bajar suben y tapan el corte
con la sección siguiente, y la niebla que cubre el próximo evento se abre hacia los
lados. Cuánto asoman y cuánto suben son `--asoma` y `--sube`, al principio del CSS; a
qué altura queda despejado el evento, el `0.58` de `js/nubes.js` (más alto, más
tarde). Con «reducir movimiento» se queda solo el borde, quieto.

## La estrella que sigue al cursor

`js/cursor.js`, con el estilo al final de `css/movimiento.css`. Solo en la
portada, con ratón y sin «reducir movimiento». Se esconde al dejar el ratón
quieto, para no tapar lo que se lee, y encima de los mapas y vídeos de fuera.
Para tenerla en toda la web, quitar la condición `path-frontpage`.

## Pack ESNcard

Archivo: `bloques/pack-esncard.html`

Las imágenes están en el tema (`images/esncard-pack/`) y se despliegan con el
código. Los gestos de los objetos están en `js/custom.js` y el diseño en
`css/portada.css`.

1. Desplegar el código y vaciar la caché.
2. Biblioteca de bloques personalizados → Añadir bloque (tipo *Básico*):
   - Descripción: `Pack ESNcard`
   - Cuerpo en **HTML completo**, modo *Código fuente*, pegar
     `bloques/pack-esncard.html`. Guardar.
3. Diseño de bloques → **esn_redesign** → región **Highlighted** → Colocar
   bloque → `Pack ESNcard`. Sin título, visible solo en `<front>`.
4. Ordenar la región como arriba y guardar.

Las rutas de las imágenes y del botón son relativas: funcionan porque el
bloque solo se muestra en la portada.

### «Lo que te ahorras con la ESNcard»

Los seis cupones de debajo del pack salen solos: dos descuentos internacionales,
dos nacionales y dos locales, de los que tienen marcada la casilla «Destacar en la
página de Descuentos» (los dos primeros de cada tipo por orden alfabético). Se
cambian marcando o desmarcando esa casilla en cada descuento.

Es solo código (`templates/block/block--packesncard.html.twig`, `css/ahorro.css` y
`_esn_redesign_descuentos_portada()`). El bloque del pack tiene que llamarse
`packesncard` (su nombre interno en Diseño de bloques); si se importa la base de
datos local, ya va así.

## «Viaja con ESN Sevilla» (acordeón de viajes)

Archivo: `bloques/viajes.html`

Las fotos (`images/viajes/galeria/`), el diseño (`css/viajes.css`) y el
funcionamiento (`js/viajes.js`) se despliegan con el código. En Drupal solo
hay que crear el bloque:

1. Desplegar el código y vaciar la caché.
2. Biblioteca de bloques personalizados → Añadir bloque (tipo *Básico*):
   - Descripción: `Viajes con ESN`
   - Cuerpo en **HTML completo**, modo *Código fuente*, pegar
     `bloques/viajes.html`. Guardar.
3. Diseño de bloques → **esn_redesign** → región **Highlighted** → Colocar
   bloque → `Viajes con ESN`. Sin título, visible solo en `<front>`.
4. Ordenar la región como arriba y guardar.

El botón «Ver próximos viajes» lleva a la página de Eventos. Los nombres en
vertical de las fotos cerradas salen solos del nombre de cada viaje.

**Añadir fotos a un viaje.** Cada foto son dos archivos en la carpeta del
viaje: `NN.webp` (1280 px de lado mayor) y `NN-m.webp` (480 px). Después se
apunta en `images/viajes/galeria/galeria.json`, dentro de su fecha, como
`["NN", ancho, alto]` (medidas de la foto grande). Las fechas salen en el orden
del archivo: la más reciente primero. Guardar las fotos **sin metadatos**: las
del móvil pueden llevar la ubicación.

**Añadir un viaje o una actividad.** Crear su carpeta con las fotos y una
`portada.webp` (1000×690), añadirlo a `galeria.json` y copiar un `<li>` en el
bloque cambiando `data-viaje` (el nombre de la carpeta), la imagen y el nombre.
El ancho de las fotos está calculado para **diez** viajes: si cambia el
número, cambiar los `9` de `--abierta` y `--cerrada` en `css/viajes.css`
(son los viajes menos uno).

## Fotos escondidas en los dibujos

Cada dibujo del fondo guarda un botón discreto, señalado con una flecha y una
cámara: un aro del puente de Triana, la campana de la Giralda, la fuente de la
Plaza de España y un abanico junto a las flamencas. La foto de «ESN Sevilla» es
otro botón, el de la Torre del Oro. Abren la misma galería que los viajes, con
fotos de ese sitio, unas seis de ESN y cuatro del monumento. Se despliega con el código (vaciar la
caché); en Drupal **no hay que crear nada**.

- Botones: `js/sitios.js`. Su sitio sobre cada dibujo (`--x`, `--y`):
  `css/fondos.css`, «Fotos escondidas en los dibujos». Si se mueve o se cambia
  un dibujo, hay que mover su botón.
- Fotos: `images/sitios/<sitio>/`, en los mismos dos tamaños y sin metadatos
  que las de los viajes, apuntadas en `images/sitios/galeria.json` como
  `["NN", ancho, alto, {"alt": "qué se ve"}]`.
- Las que **no son de ESN** vienen de Wikimedia Commons con licencia libre. Es
  obligatorio poner el autor: añadir `autor`, `licencia`, `fuente` y
  `urlLicencia`, y la galería lo muestra sola. No usar fotos de Google Imágenes:
  casi todas tienen dueño.

## «Descubre nuestras experiencias» (vídeos de TikTok)

Archivo: `bloques/tiktok.html`

Sustituye al carrusel de Instagram. El diseño (`css/tiktok.css`), el
funcionamiento (`js/tiktok.js`) y las portadas (`images/tiktok/`) se despliegan
con el código. En Drupal **no se crea un bloque**, se cambia el que ya hay:

1. Desplegar el código y vaciar la caché.
2. Biblioteca de bloques personalizados → **Feed Carrusel Instagram** → Editar.
3. Marcar «Crear nueva revisión» (así se puede volver al carrusel anterior).
4. Cuerpo en **HTML completo**, modo *Código fuente*: sustituirlo todo por
   `bloques/tiktok.html`. Guardar.

**En `localhost` los vídeos no se reproducen**: TikTok lo rechaza y sale el
aviso «Verlo en TikTok». En esnsevilla.org sí funcionan.

**En ordenador el vídeo arranca solo** y sin sonido al llegar a la sección, si
el visitante ha aceptado las cookies. En móvil, o si no las ha aceptado, hay
que pulsarlo. Conviene dar de alta TikTok en el aviso de cookies (grupo
*Videos*, con el nombre de máquina `tiktok`): el código ya lo tiene en cuenta.

**Cambiar un vídeo.** Copiar o editar un `<li>` del bloque: el número del final
de la dirección del vídeo va en `data-video` y en el enlace; después, el nombre
y la portada (vertical, 506×900, `.webp`, mejor un momento con gente). El
primero de la lista es el que sale en el centro. Hacen falta al menos tres; con
cinco queda mejor. No se necesita ninguna clave de TikTok.

## «¿Acabas de llegar a Sevilla?»

Archivo: `bloques/acabas-de-llegar.html`

1. Desplegar el código y vaciar la caché (Configuración → Rendimiento →
   Vaciar todas las cachés).
2. Estructura → Diseño de bloques → **Biblioteca de bloques personalizados** →
   Añadir bloque personalizado (tipo *Básico*).
   - Descripción: `Acabas de llegar`
   - Cuerpo: cambiar el formato de texto a **HTML completo**, pasar el editor a
     modo *Código fuente* y pegar el contenido de `bloques/acabas-de-llegar.html`.
   - Guardar.
3. Estructura → Diseño de bloques → tema **esn_redesign** → región
   **Highlighted** → Colocar bloque → `Acabas de llegar`.
   - Desmarcar «Mostrar título».
   - Visibilidad → Páginas → Mostrar solo en las páginas listadas: `<front>`.
   - Guardar.
4. Ordenar la región **Highlighted** como arriba y guardar.
5. Comprobar la portada en escritorio y en móvil.

El diseño va aparte y se despliega con el código: los pasos, sin tarjeta, en
`css/portada.css`; la Catedral y el suelo en el que se apoya (`--suelo`), en
`css/fondos.css`; el azulejo de los números es `images/azulejo-numero.svg`.

Los enlaces del bloque son relativos (`esncard`, `buddy-program`,
`eventos_esn`), así que funcionan igual en local y en producción.

## «ESN Sevilla»: título y texto

No es un bloque nuevo: es el contenido **Cabecera** (nodo 1, tipo *Página
básica*) que muestra la vista `cabecera`. El diseño (sin tarjeta, con la foto al
lado) va en `css/hero.css`, y la foto es `images/esn-torre-del-oro.webp`: se
despliegan con el código.

1. Contenido → buscar **Cabecera** → Editar.
2. En el cuerpo (modo *Código fuente*), cambiar `<h2>ESN SEVILLA</h2>` por
   `<h2>ESN Sevilla</h2>`, y sustituir el párrafo que empieza por
   «Erasmus Student Network Sevilla nace en el año 1992…» por:

   ```html
   <p>Somos la asociación de estudiantes internacionales de Sevilla. Desde 1992 acompañamos a los más de 2000 Erasmus que llegan cada año a la ciudad.</p>
   ```

   Cambiar también la línea del botón, `<h3><a href="who">¿Quiénes somos?</a></h3>`,
   por esta, y no tocar las redes:

   ```html
   <h3><a href="who"><span class="hero-caras"><img alt="" height="120" loading="lazy" src="themes/custom/esn_redesign/images/equipo/manuel-serrano.webp" width="120"><img alt="" height="120" loading="lazy" src="themes/custom/esn_redesign/images/equipo/daniel-jimenez.webp" width="120"><img alt="" height="120" loading="lazy" src="themes/custom/esn_redesign/images/equipo/marina-gonzalez.webp" width="120"><img alt="" height="120" loading="lazy" src="themes/custom/esn_redesign/images/equipo/daniela-fontes.webp" width="120"></span>Conoce al equipo</a></h3>
   ```

   Las caras están en `images/equipo/` (cuadradas, 120 × 120, WebP). Para cambiar a
   alguien, se sube su cara ahí y se cambia el nombre del archivo en la línea. En
   móviles muy estrechos la cuarta no sale, para que quepa.
3. Marcar «Crear nueva revisión» (así se puede volver al texto anterior) y
   guardar.

Ese contenido tiene su propia dirección, `/cabecera`, que es una página suelta sin
diseño y salía en Google. En Configuración → Búsqueda y metadatos → Redirecciones
de URL, añadir una de `node/1` a la portada (`<front>`), con código 301. No
despublicar el contenido: la portada se quedaría sin este bloque.

## «Dónde estamos» (antes «We are here»)

No hace falta crear nada en Drupal: se despliega con el código
(`templates/views/views-view--mapa.html.twig`, `esn_redesign.theme`,
`css/footer.css` y `js/custom.js`). Sustituye a la franja del mapa en todas las
páginas donde ya salía (todas menos `/eventos_esn`).

- Las oficinas y sus horarios salen de los contenidos de tipo **Horarios**
  («Centro Internacional» y «Horario oficina CEYE»), los mismos del pie. Para
  cambiar un horario, se edita ese contenido y cambia en los dos sitios.
- El nombre de cada oficina es el **comentario** del primer tramo de su
  horario («Centro Internacional», «Facultad CEYE»). El mapa busca ese nombre
  en Google Maps, así que si se cambia, hay que comprobar que el mapa sigue
  encontrando el sitio.
- Si se añade otro contenido de tipo Horarios con horario, aparece como una
  oficina más.

Después de desplegar, **vaciar la caché** (Configuración → Rendimiento) para
que Drupal lea el archivo `.theme` y la plantilla nuevos.

## Limpieza y textos del pie

Lo de diseño se despliega con el código: se ocultan las etiquetas pequeñas
sobre los títulos («EVENTOS» en el destacado y «ESN SEVILLA EN INSTAGRAM»), el
botón «Ver más» pierde el brillo azul y el bocadillo «¡Síguenos!» deja de botar.
Las etiquetas siguen en el HTML de sus bloques; solo se ocultan con CSS.

Los textos están en la base de datos, así que hay que cambiarlos a mano:

1. **«FOLLOW US ON» → «Síguenos».** Estructura → Diseño de bloques → bloque
   de redes sociales del pie (*Social Media Links*) → Configurar → Título:
   `Síguenos` → Guardar.
2. **Textos legales.** Biblioteca de bloques personalizados → **Aviso legal** →
   Editar → *Código fuente* → pegar `bloques/aviso-legal.html` → Guardar. Son los
   mismos enlaces, sin mayúsculas y con «Política» bien escrito. (El bloque
   «Pólitica de privacidad» tiene la misma errata; en local también está
   corregido, aunque no está colocado en ninguna región.)
3. **Título de la página de privacidad.** Contenido → «Pólitica de privacidad
   y protección de datos» → Editar → título `Política de privacidad y
   protección de datos` → Crear nueva revisión → Guardar.

El pie va en tres columnas (`css/footer.css`, apartado 3): redes, horarios y
textos legales. TikTok y WhatsApp no están entre las redes del módulo: los añade
`esn_redesign_preprocess_social_media_links_platforms()`, donde están sus
enlaces. Las demás se cambian en el bloque de redes sociales.

«Contáctanos», debajo de «Síguenos», lo pone `_esn_redesign_contactanos()`
(`esn_redesign.theme`), con su correo y sus enlaces. El de Gmail abre un correo
nuevo a la junta; en el móvil, `js/custom.js` abre la aplicación de correo.
Sustituye a la antigua página de Contacto, que está sin publicar y con su enlace
del menú desactivado (en la base de datos); `/contact_list` lleva a este apartado.

## Silvio en la esquina (todas las páginas)

Se aparta solo en el puente del pack, los vídeos, el mapa, los logos y el pie,
y mientras se ve el aviso de cookies (`js/custom.js` y `css/widget.css`).

Era un modelo 3D de 15 MB que bloqueaba la página al montarse. Ahora es una
imagen animada de medio mega (`images/silvio-baile.webp`), grabada desde ese
modelo; con «reducir movimiento» sale quieto (`images/silvio-quieto.webp`).

Encima lleva la burbuja de WhatsApp, que abre el Linktree de ESN Sevilla y se
aparta con él. El enlace está en el mismo bloque, en el primer `<a>`; el dibujo
es `images/whatsapp.svg`.

**En producción:** editar el bloque **«SILVIO 3D»**, marcar *Crear nueva
revisión*, abrir *Código fuente* y cambiar todo el contenido (también la línea
`<script>` de Model Viewer) por el de `bloques/silvio.html`. Mientras no se
cambie, se sigue viendo el modelo 3D. Después se pueden borrar del tema
`images/Silvio3D.glb`, los estilos `.esn-mascot-model` de `css/widget.css` y
`updateMascot()` de `js/custom.js`.

## Selector de idioma y colaboradores (todas las páginas)

No hay que crear nada en Drupal: se despliega con el código. Después de
desplegar, **vaciar la caché**.

- **Idiomas:** en vez de las banderas de GTranslate salen botones con texto.
  Con la web en español se destaca «English»; con la web traducida, «Español»
  para volver. Los idiomas son los activados en la configuración de GTranslate
  (hay nombres para español, inglés, francés, alemán, italiano, portugués,
  neerlandés y polaco; para otro, añadirlo en
  `esn_redesign_preprocess_gtranslate()`). La traducción sigue siendo la de
  Google, pero su programa solo se descarga al ir a elegir un idioma o si la
  web ya está traducida (`js/idiomas.js`): antes frenaba todas las páginas. Si
  Google no responde en 15 segundos, los botones vuelven a como estaban.
- **Logos de colaboradores:** el nombre que oye quien usa lector de pantalla es
  el título de la ficha. Si un colaborador tiene dos fichas con el mismo
  título (caso de Lobster), en el carrusel sale solo la más reciente; las dos
  páginas siguen publicadas. En ordenador la fila pasa entera y sin saltos:
  `js/custom.js` repite la lista (la copia no la leen ni el teclado ni los
  lectores de pantalla). La velocidad es el `1.9`, segundos por logo.
- **Iconos de redes del pie:** son dibujos del propio tema (en
  `esn_redesign_preprocess_social_media_links_platforms()`), ya no se descarga
  la librería Font Awesome de otra web. Hay dibujo para Instagram, correo,
  Facebook, Twitter y LinkedIn; si se añade otra red en el bloque, sale su
  nombre escrito hasta que se añada su dibujo ahí.
- **Enlaces que abren otra pestaña:** el aviso «Se abre en otra pestaña» se
  pone solo (`js/custom.js`), no hay que escribirlo.

## De una página a otra (todas las páginas)

Al cambiar de página, el navegador funde la que se deja con la nueva
(`css/transiciones.css`). De la portada a la ESNcard, si la tarjeta del pack está
a la vista, viaja hasta la grande (`js/transiciones.js`, que va escrito dentro de
la página). Con «menos movimiento» solo hay fundido. Los navegadores que no
saben hacerlo, y las páginas que tardan más de unos 4 segundos, cambian como
siempre.

Al poner el ratón sobre un enlace de la web, Chrome y Edge van pidiendo esa
página (`esn_redesign_page_attachments_alter()` en `esn_redesign.theme`). No
cuenta visitas y no se hace con la sesión iniciada. **Si algún día una dirección
hace algo solo con abrirla** (borrar, dar de baja…), hay que añadirla a `$fuera`.

## Aviso de cookies en español (todas las páginas)

Se despliega con el código; después, **vaciar la caché**. No hay que traducir
nada en el panel: las traducciones están en `textos/cookies.php` y sustituyen a
los textos en inglés que trae el módulo COOKiES. Si se escribe otro texto en
Configuración → COOKiES, se ve ese. Si se añade un servicio o un grupo nuevo,
sus textos se escriben ya en español en el panel o se añaden a ese archivo.

El aspecto está en `css/cookies.css`: una tarjeta abajo, para que en el móvil no
tape media pantalla. «Rechazar» y «Aceptar» tienen que verse igual de claros: lo
pide la normativa.

La página «Información sobre las cookies» (`/cookies/documentation`) la genera
el módulo aparte y sigue en inglés.

## Destacado automático (próximos eventos)

No hay que crear nada en Drupal: se despliega con el código
(`templates/block/block--destacadodelmes.html.twig`, `esn_redesign.theme`,
`css/entrada.css`, `js/custom.js` y `js/eventos.js`). Después de desplegar, **vaciar la caché**.

- El bloque «Destacado del mes» sigue en su sitio, pero ya no se usa su
  contenido: muestra solo los **eventos publicados que aún no han pasado**, del
  más próximo al más lejano, cada uno como una entrada. **Siempre se ve el más
  cercano**: no pasa solo; con varios salen unas flechas para ver los demás.
- Lleva los días que quedan y el botón que toque: «Comprar entrada», «Lista de
  espera» o «Quiero que me avisen» (los dos últimos se abren en una ventana, sin
  salir de la portada). Es lo mismo que en la página de Eventos y se cambia
  igual, en cada evento.
- Cada entrada usa del evento: el **título**, la **fecha** y la **Imagen de
  fondo**. Lleva a ese mismo evento en la página Eventos.
- Un evento deja de salir al día siguiente de su fecha. Si no queda ninguno, el
  bloque no se muestra y debajo del vídeo empieza el pack ESNcard.
- La foto se ve casi cuadrada en la entrada: mejor horizontal normal (3:2 o
  4:3), de unos 1000 px de ancho y con lo importante en el centro. De las muy
  alargadas (como la de Ibiza, 1600×400) solo se ve el trozo del centro. Sin
  foto sale un fondo de azulejos.
- La foto original no se enseña tal cual: la primera vez que sale un evento se
  crea una copia ligera en la carpeta de archivos públicos (`destacado/`). Si se
  cambia la foto del evento, se crea otra. Se puede vaciar esa carpeta (y
  después la caché) sin perder nada.

## Página de Eventos (`/eventos_esn`)

El próximo evento en grande con los días que quedan y los demás, mes a mes
(`templates/views/views-view--eventos-esn.html.twig`, `css/eventos.css`,
`js/eventos.js` y `_esn_redesign_eventos_proximos()` en `esn_redesign.theme`).

Pasos en producción (antes, los puntos 1 y 2 de «Avisos por correo», más abajo):

1. Copia de seguridad de la base de datos y desplegar el código (tema y
   `modules/custom/esn_viajes`).
2. En **Ampliar**, activar **«ESN Sevilla: viajes»**. Al activarse añade las
   casillas nuevas a los eventos y crea, ya publicados y con foto, los ocho
   viajes del segundo cuatrimestre de 2027. No repite los que ya estén con el
   mismo nombre y día.
3. **Vaciar la caché** y mirar `/eventos_esn` y la portada.

Lo que se hace en Drupal con cada viaje:

- **Cuando salgan las entradas**, pegar el enlace de compra en **Enlace
  EventUp**. Hasta entonces sale «Entradas próximamente» y el botón
  «Quiero que me avisen»; al pegarlo, aparece «Comprar entrada» y se avisa por
  correo a quien lo pidió.
- **Agotado**: en lugar del botón de compra sale **Lista de espera**.
- **Día de vuelta**: solo si dura más de un día («12–14»).
- **Fecha por confirmar**: lo que se lee en lugar de la fecha («A finales de
  mayo»). La fecha del evento solo sirve entonces para ordenarlo. Al saber el
  día, poner la fecha buena y borrar este texto.
- **Fotos de otros años**: la galería que abre «Ver fotos», las mismas del
  acordeón de la portada. Para añadir otra hay que sumarla en
  `images/viajes/galeria/` y a la lista del campo `field_galeria`.

Los viajes pasados desaparecen solos al día siguiente.

El autobús con Silvio que pasa junto al título está dibujado en
`templates/misc/autobus-silvio.html.twig` y se mueve desde `css/eventos.css`
(`--ciclo` es lo que tarda en volver a pasar). Lleva el nombre de LEMUS, la empresa
de autobuses con la que colabora ESN Sevilla. Es solo código: no hay que tocar
nada en Drupal.

### Lista de espera

- El botón sale solo al marcar «Agotado» y se quita al desmarcarlo o cuando ya ha
  salido el viaje. Pide nombre y correo, y cada correo se apunta una sola vez por
  viaje.
- Las listas están en **Contenido → Listas de espera y avisos** (y en el formulario de
  cada viaje, junto a «Agotado»). Se puede marcar a quién se ha avisado, quitar a
  alguien y descargarla para Excel. La web no escribe a nadie por su cuenta.
- Las ven los administradores. Para que las vea otro rol: **Usuarios → Permisos →
  «Ver las listas de espera y los avisos de los viajes»**.
- Cada lista se borra sola 30 días después del viaje (con el cron de Drupal).
- **Antes de publicarlo**, comprobar que la política de privacidad menciona estos
  datos: nombre y correo, para avisar de plazas libres, 30 días.
- Si `esn_viajes` ya estaba activado de antes, ejecutar `/update.php` para crear
  las tablas. Al activarlo por primera vez no hace falta.

### Avisos por correo («Quiero que me avisen»)

- Al guardar un viaje con su **Enlace EventUp**, sale un correo a cada persona
  que lo pidió: uno solo, con el enlace de compra y otro para borrarse. Al lado
  del enlace, el formulario dice a cuántas personas se va a escribir.
- El enlace del correo pasa por la web (`/evento/…/comprar`), así que si se
  corrige el de EventUp, los correos ya enviados llevan al bueno.
- Al guardar se manda durante un minuto como mucho. Lo que quede sale en tandas,
  con las visitas a la web (cada 5 minutos) y con el cron: no hace falta ninguna
  tarea programada en Plesk.
- Si un correo falla se prueba hasta 10 veces. Si fallan todos, la web espera media
  hora y vuelve a probar. En **Contenido → Listas de espera y avisos → Avisos** hay
  un botón, **Enviar ahora los que faltan**, para no esperar.
- «Enviado» quiere decir que el correo ha salido de la web, no que haya llegado.
- Los datos se borran 30 días después del viaje. La política de privacidad
  también tiene que mencionar este uso del correo.

**Cuenta que envía.** Sin ella, los correos salen del servidor de Plesk. La prueba
del 27-12-2026 a una dirección `@esnsevilla.org` no apareció en su Gmail, y a otras
direcciones no se ha probado. Hace falta
una cuenta de Google de la asociación con una «contraseña de aplicación»:

1. En Google, con esa cuenta: activar la verificación en dos pasos y crear la
   contraseña en `https://myaccount.google.com/apppasswords`.
2. En la web, activar el módulo **SMTP Authentication Support** y abrir
   `/admin/config/system/smtp`. Afecta a todos los correos de la web.
   - *SMTP server*: `smtp.gmail.com`. *SMTP port*: `587`. *Use encrypted protocol*:
     *Use TLS*.
   - *Username*: la dirección completa. *Password*: la contraseña de aplicación.
   - *E-mail from address*: la misma dirección. *E-mail from name*: ESN Sevilla.
   - *E-mail address to reroute all emails to*: vacío.
   - *Set SMTP as the default mailsystem*: **On**.
3. **Prueba final**: en los avisos de un viaje, pulsar **Enviarme una prueba**. Llega
   al correo de la cuenta con la que se ha entrado. Tiene que llegar, y no a spam, y
   los dos enlaces tienen que empezar por `https://esnsevilla.org`.

La contraseña se guarda en la base de datos: quitarla de cualquier copia que se pase
al equipo.

## Página de Descuentos (`/menu_descuentos`)

Una entrada con tres partes (Locales, Nacionales e Internacionales) y hasta
tres descuentos de ejemplo en cada una. Sustituye a las tres banderas.

- Plantilla `templates/content/node--descuentos.html.twig`, estilo
  `css/descuentos.css` y datos en `_esn_redesign_pagina_descuentos()`
  (`esn_redesign.theme`), donde también están los textos de cada parte.
- Los ejemplos se eligen en Drupal, en cada descuento, con tres casillas:
  «Descuento en corto» («10 %», «Gratis»), «En qué» («De domingo a miércoles»)
  y «Destacar en la página de Descuentos». Salen tres por tipo, por orden
  alfabético; sin «Descuento en corto» no sale.
- Las casillas las crea el módulo `modules/custom/esn_descuentos`. Al
  activarlo se destacan nueve descuentos y se apaga (no se borra) el bloque
  «Descuentos» de las banderas.
- En producción: si se importa la base de datos local, ya va activado. Si no,
  activar «ESN Sevilla: descuentos» en `/admin/modules` y vaciar la caché.

### Descuentos locales (`/descuentos`)

La maqueta de Sevilla con un punto por local, la ficha del elegido y la lista
completa por grupos. Sale de la vista «partners_locales».

- Plantilla `templates/views/views-view--partners-locales.html.twig`, estilo
  `css/locales.css`, `js/locales.js` y datos en
  `_esn_redesign_descuentos_locales()` (`esn_redesign.theme`).
- En cada descuento local, además de las tres casillas de arriba: «Grupo»,
  «Dónde está» (la calle, o «Por internet»), «Punto en el mapa» (se pulsa en la
  maqueta) y «Lleva a otra página» (Lyra Tattoo: su Instagram).
- El punto se guarda en la ciudad, no en la imagen, y vale para ordenador y
  móvil: `images/mapa/maqueta.json` hace la conversión.
- La maqueta es una imagen (`images/mapa/*.webp`). **Los edificios azules van
  dentro**: al añadir o quitar un local, el punto cambia solo, pero el edificio
  no. Para rehacerla: `herramientas/maqueta/maqueta.html`.
- En producción, si no se importa la base de datos local, pasar
  `/update.php` (crea las casillas nuevas y rellena los locales).

### Descuentos nacionales (`/descuentosnacionales`)

La lista por grupos, sobre papel blanco. Sale de la vista «partners_nacionales».

- Plantilla `templates/views/views-view--partners-nacionales.html.twig` y datos
  en `_esn_redesign_descuentos_nacionales()`. El estilo y el botón de copiar son
  los de los locales (`css/locales.css`, `js/locales.js`).
- En cada descuento nacional, además de las tres casillas de siempre: «Grupo»,
  «Código» (sale con un botón para copiarlo), «Cómo se consigue» (si no hay
  código) y «Su web» (el enlace «Ir a su web»).

### Descuentos internacionales (`/descuentosinternacionales`)

Un billete largo con un tramo por descuento y un cielo que va del amanecer a la
noche. Sale de la vista «partners_internacionales».

- Plantilla `templates/views/views-view--partners-internacionales.html.twig`,
  estilo `css/europa.css` (encima de `css/locales.css`) y datos en
  `_esn_redesign_descuentos_internacionales()`.
- En cada descuento, además de las tres casillas de siempre: «Cómo se usa»,
  «Código» (solo si es el mismo para todos), «Dónde se consigue» (el botón dice
  «Ir a ESNcard.org» si es de allí) y «Dibujo».
- El orden es el de la casilla «Dibujo». Los dibujos están en `images/europa/`;
  el avión es el de la portada. Para añadir uno: un SVG de 320×220 con el nombre
  de la opción, y la opción en la casilla.
- «ESN Internacional» no es un descuento: sale debajo del billete, como enlace.
  Se reconoce por el título.

### Página de cada descuento

Todos los descuentos (locales, nacionales e internacionales) usan la misma
plantilla, `templates/content/node--descuento.html.twig`, con el estilo en
`css/descuento.css`. Los datos los prepara `_esn_redesign_pagina_descuento()`
(`esn_redesign.theme`) con las casillas de cada contenido:

- **Dibujo:** los locales con «Punto en el mapa» salen con su trozo de maqueta;
  los demás, con la Giralda. Los nacionales llevan la Plaza de España y los
  internacionales su propio dibujo.
- **Botones:** «Cómo llegar» si está en el mapa, y «Ir a su web» si tiene web.
  En los locales la web se escribe en la casilla «Su web» y el código en
  «Código» (son nuevas, las crea `esn_descuentos_update_9004()`).
- **Logo:** la imagen del contenido. Si no tiene, no sale nada.
- **Al final:** hasta tres descuentos del mismo grupo. Se eligen solos.
- **Sin «En corto»** (ESN Internacional, que no es un descuento) sale a una
  columna, sin cifra ni botones.

El texto se edita en Drupal, en el cuerpo del contenido: empieza por el título
«Cómo se usa», después las condiciones y al final «Sobre…» (títulos de nivel 2).
La copia de cada texto está en `bloques/descuentos/<número>-<nombre>.html`. Son
datos, así que llegan a producción al importar la base de datos.

## «¿Quieres ser nuestro partner?» (`/hazte-partner`)

La página, el formulario y el correo son del módulo **«ESN Sevilla: partners»**
(`modules/custom/esn_partners`); el aspecto, de `css/partner.css` y `js/partner.js`.
Se entra por el menú, **Descuentos → Hazte partner**.

- Cada propuesta sale por correo a la dirección de `ESN_PARTNERS_CORREO`, al
  principio de `esn_partners.module`. Al responder, se escribe a la empresa.
- Queda una copia en **Contenido → Propuestas de partners**, con el estado del
  correo. Si no sale, lo reintenta el cron de Drupal (3 intentos en total). Las
  copias no se borran solas: cada una tiene su enlace «Borrar».
- La lista la ven los administradores. Para otro rol: **Usuarios → Permisos →
  «Ver las propuestas de partners»**.
- Los logotipos salen de los descuentos locales publicados; los seis primeros se
  eligen en `Propuesta::LOGOS`.

En producción: importando la base de datos local, el módulo y el enlace del menú ya
van puestos. Si no, activar el módulo en **Ampliar** y añadir el enlace en el menú.
En los dos casos hace falta la cuenta de correo de «Avisos por correo», y que la
política de privacidad mencione estos datos: nombre, correo, teléfono y propuesta,
para responderla. Después, mandar una propuesta de prueba.

## Página ESNcard (`/esncard`)

Archivo: `bloques/pagina-esncard.html`. No es un bloque: es el cuerpo de la
página «ESNCard».

**En producción:**

1. Subir el código.
2. Contenido → «ESNCard» → Editar → en el cuerpo, formato *Full HTML* y *Código
   fuente*: borrar lo que hay y pegar `bloques/pagina-esncard.html`.
3. En «Editar resumen», encima del cuerpo, pegar el texto que sale en Google:

   `Saca tu ESNcard en Sevilla por 18 €: viajes y actividades, descuentos en Ryanair, FlixBus, Alsa y restaurantes, y tote bag, abanico y abrebotellas de regalo.`
4. Cambiar el título de «ESNCard» a «ESNcard»: es el que sale en la pestaña del
   navegador y en Google.
5. Crear nueva revisión → Guardar, y vaciar la caché.

Hasta que no se pega, la página se ve como siempre. Para volver atrás: pestaña
«Revisiones» de esa página.

Arriba está la tarjeta de Silvio (`images/esncard-pack/esncard.webp`, la misma
del pack) y al bajar, el formulario de eventupp.eu. Los colores están al
principio de `.esn-tarjeta` en `css/tarjeta.css`: marrón `#603e1e`, oro claro
`#f1d9a8` y oro `#ffc34d`. El giro está en `js/tarjeta.js`: entra una vez, se
inclina hacia el ratón o sigue al dedo, y en reposo no hace nada; con «reducir
movimiento» se queda quieta.

El aviso de encima del formulario («en «Region» elige Sevilla…») describe cómo
es el formulario hoy: si eventupp.eu lo cambia o lo traduce, hay que retocarlo.

El formulario se carga al acercarse a él o al pulsar el botón (`js/tarjeta.js`):
su dirección está en `data-formulario`, y también en el enlace de debajo. Empieza
bajo, para el primer paso, y crece a 760 px al tocarlo (`.is-abierto`).
Mientras carga se ven dos tarjetas blancas con la forma del primer paso
(`.esn-formulario__cargando`): si eventupp.eu cambia el diseño, ajustar su alto.

Las tres dudas de encima del formulario salen en columnas y, en el móvil,
plegadas. Para añadir otra, copiar un `<li>` entero. «Read this page in English»
pulsa el botón de idioma de la barra y se oculta con la página ya traducida.

Si cambia el precio, está dos veces en ese archivo (y una el del pack con
camiseta, 25 €) y en el resumen, y también en los bloques
«Pack ESNcard» y «Acabas de llegar».

## Quiénes somos (`/who`)

Archivo: `bloques/quienes-somos.html`. Es el cuerpo de la página «Quiénes somos».

**En producción** (si se importa la base de datos local, ya va hecho):

1. Subir el código.
2. Contenido → «Quiénes somos» → Editar → en el cuerpo, formato *Full HTML* y
   *Código fuente*: pegar `bloques/quienes-somos.html` → Guardar.
3. Estructura → Diseño de bloques: deshabilitar «Junta Directiva», «Miembros
   Activos ESN Sevilla» y «Miembros de Honor ESN Sevilla».
4. Vaciar la caché.

**Quitar a alguien:** borrar su `<li>` entero. **Cambiar un cargo:** está en el
`<li>` de cada persona, dentro de «Junta directiva». **Añadir a alguien:** copiar un
`<li>`, cambiar nombre y enlace, y poner su foto en `images/quienes/`: vertical,
de 512 × 640 píxeles, en WebP y sin datos de ubicación. Voluntarios va por orden
alfabético. Para la parrilla de caras conviene otra más cerrada, de 128 × 160, con
el mismo nombre en `images/quienes/mini/`; si falta, se usa la grande.

Al bajar, `js/quienes.js` encoge la foto de grupo (`grupo-1400.webp` y tres
copias pixeladas) hasta la tarjeta, que enseña la foto de quien está a su
altura, bajo el ratón o con el foco. Con «reducir movimiento» la foto no se
mueve; sin JavaScript cada foto sale en su fila.

Entre la foto y la lista sale «Choose your fighter» (`choose-your.svg` y
`fighter.svg`, letras dibujadas para esta página) con todas las caras alrededor de
la tarjeta. Al pasar el ratón por una se ve en grande; al pulsarla, la página va a
su fila; la casilla «?» elige al azar. La parrilla la monta el JavaScript con las
personas de la lista: no hay que añadirlas en dos sitios. Son 5 filas de 10
(50 personas), con la «?» debajo, a la derecha: si entra alguien más, hay que ampliar
sus columnas en `css/quienes.css`. Lo que dura parado es
`--pausa`, en `css/quienes.css`.

La letra, `fonts/esn-arcade.woff`, está dibujada para esta página: solo tiene
mayúsculas, números, tildes y signos. Para que se vea nítida, los tamaños van de
8 en 8 px. Estilo: `css/quienes.css`.

## «Silvio al vuelo», el juego (`/silvio-al-vuelo`)

Archivo: `bloques/juego.html`. Es el cuerpo de la página «Silvio al vuelo». Se entra
por la barra, entre Descuentos y Buddy Programme (Estructura → Menús).

**En producción** (si se importa la base de datos local, ya va hecho): subir el
código, crear una página básica con ese archivo en el cuerpo (*Full HTML*, *Código
fuente*) y el alias `/silvio-al-vuelo`, añadir el enlace al menú y vaciar la caché.

- **Frases al perder:** son los `<li>` de `esn-juego__frases`; sale una al azar y no
  se repite hasta que han salido todas. Para añadir otra, copiar un `<li>`.
- **Más fácil o más difícil:** los números del principio de `js/juego.js` (hueco,
  velocidad, distancia…). Se va complicando hasta los 30 puntos.
- **Música:** el himno de Andalucía, algo más rápido y con sonido de consola. No hay
  archivo: lo toca el navegador con las notas de `COPLA`, en `js/juego.js`, sacadas de la
  partitura oficial de la Junta. `PULSO` es la rapidez y `VOLUMEN`, el volumen. Suena al
  jugar y se quita con el botón del altavoz, que se recuerda. Solo se usa la melodía,
  que la ley declara popular; ni la letra ni el arreglo de José del Castillo. Ojo: la
  Ley 3/1982 prohíbe versiones del himno que «menoscaben su alta significación».
- **La barra de la web** se esconde mientras se juega (`is-jugando`, en `css/juego.css`).
- **Obstáculos de abajo:** la Torre Pelli, la Giralda y Gambrinus, con más o menos
  barriles según la altura. Gambrinus está redibujado en píxeles a partir de la mascota de
  Cruzcampo, sin su nombre ni su logotipo; es una figura de la marca (Heineken España):
  conviene pedirles permiso antes de publicarlo.
- **Obstáculos de arriba:** se turnan los farolillos y las ramas de un naranjo, con naranjas
  y azahar (`COLGANTES`).
- **Fluidez:** se dibuja lo que toca en cada imagen, sea la pantalla de 60 o de 144 Hz; el
  sonido y los giros de Silvio se preparan en la pantalla de inicio. Los acordes del
  estribillo son los de las grabaciones oficiales de la Junta.
- **Segundo fondo:** a los 30 puntos (`PLAZA`) se deja Triana y se llega a la plaza de
  toros, con la Torre del Oro al lado. Al empezar otra partida se vuelve a Triana.
- **Atardecer y noche:** atardece a los 30 puntos (`TARDE`) y se hace de noche a los 60
  (`NOCHE`), poco a poco (`CAMBIO`, en segundos). Los colores están en `LUCES`. Cada
  partida empieza de día.
- **Dibujos:** todos en `images/juego/hoja.webp` (14 KB). Si se cambia alguno de sitio,
  sus medidas están en `DIBUJOS`, `TORRES`, `COLGANTES` y `ENCENDIDO` (las ventanas
  iluminadas), en `js/juego.js`.
- El récord se guarda solo en el navegador de cada persona (`esn-silvio-record`).
- `css/juego.css` y `js/juego.js` se cargan solo en esta página, y el juego se para
  si no está a la vista. Mientras se ve, el Silvio de la esquina se aparta.

## ESN (`/esn`)

Archivo: `bloques/pagina-esn.html`. Es el cuerpo de la página «¿Qué es ESN?».

**En producción** (si se importa la base de datos local, ya va hecho): subir el
código, pegar ese archivo en el cuerpo de la página (*Full HTML*, *Código fuente*)
y vaciar la caché.

Las cifras, los principios, la visión y los valores se cambian en ese texto. Los
dibujos los pone `css/que-es-esn.css` por orden: tienen que ser 8 principios (uno
por brazo de la estrella) y 7 valores (uno por farolillo).

## Causas (`/causas`)

Sale de los contenidos de tipo «Causas», uno por azulejo: el nombre es su campo
Título, y el texto y la foto, su cuerpo (la foto es la primera imagen). Se editan
desde Drupal, sin tocar código. Los dibujos de los azulejos están en
`images/causas/`, con el nombre de la causa; si se añade una causa sin dibujo, usa
su campo Imagen. Los colores van por nombre en `css/causas.css`.

Plantilla: `templates/views/views-view--causas.html.twig`. Al pulsar un azulejo,
`js/causas.js` enseña su texto y pone la causa en la dirección
(`/causas#cultura`), así que se puede enlazar.

**En producción** (si se importa la base de datos local, ya va hecho): en
Configuración → Redirecciones de URL, mandar `node/125` a `node/130`, las páginas
antiguas de cada causa, a `causas#cultura`, `causas#educacion-y-juventud`,
`causas#salud-y-bienestar`, `causas#inclusion-social`,
`causas#empleabilidad-y-habilidades` y `causas#sostenibilidad`, en ese orden.

## Enlace «Pasar al contenido principal»

Se despliega con el código; después, **vaciar la caché**. Sale al pulsar el
tabulador al entrar en cualquier página. En la portada, la plantilla
`templates/layout/page--front.html.twig` mete todos los bloques en el contenido
principal; en las demás páginas se usa la de Bartik.

## Google y redes

- **Al compartir la web** (WhatsApp, Instagram, X) sale `images/compartir.jpg`
  (1200 × 630). Para cambiarla, otra foto con ese nombre y tamaño. El título y la
  descripción son los de cada página.
- **Viajes para Google**: la página de Eventos lleva los datos de cada viaje
  (`_esn_redesign_eventos_google()` en `esn_redesign.theme`). Un destino nuevo hay
  que añadirlo a la lista `$lugares`; sin fecha cerrada no sale.
- **Datos de la asociación**: la portada lleva, sin que se vean, el nombre, el logo,
  el año y las redes (`_esn_redesign_asociacion_google()` en `esn_redesign.theme`).
  Si cambia una red, se cambia ahí también.
- **Mapa del sitio**: `https://esnsevilla.org/sitemap.xml`, anunciado en
  `robots.txt`. Se rehace solo con el cron.
- **Una sola dirección**: `www.esnsevilla.org` lleva a `esnsevilla.org`
  (`.htaccess`).
- **Cron en producción**: la cuenta de Plesk no tiene permiso para tareas
  programadas. Lo lanza Drupal con las visitas, cada hora como mucho. Los avisos de
  entradas salen al guardar el viaje; el cron solo manda los que queden.
- **Política de privacidad**: la parte de los formularios está en
  `bloques/privacidad-formularios.html`.
