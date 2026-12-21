# Portada: pasos en producción

El diseño de las secciones nuevas de la portada está en el tema
(`css/portada.css`) y se despliega con el código. El **contenido** de cada
sección es un bloque de Drupal, así que hay que crearlo a mano en el panel de
producción después de desplegar.

El HTML de cada bloque está en `bloques/`. Si se cambia el texto en Drupal,
conviene actualizar también ese archivo para que no se pierda la referencia.

## Orden de la región Highlighted

1. Destacado del mes
2. Pack ESNcard
3. Acabas de llegar
4. Cabecera (la tarjeta «ESN Sevilla»)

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

## 1. «¿Acabas de llegar a Sevilla?»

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

Los enlaces del bloque son relativos (`esncard`, `buddy-program`,
`eventos_esn`), así que funcionan igual en local y en producción.
