# Portada: pasos en producción

El diseño de las secciones nuevas de la portada está en el tema
(`css/portada.css`) y se despliega con el código. El **contenido** de cada
sección es un bloque de Drupal, así que hay que crearlo a mano en el panel de
producción después de desplegar.

El HTML de cada bloque está en `bloques/`. Si se cambia el texto en Drupal,
conviene actualizar también ese archivo para que no se pierda la referencia.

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
4. En la región **Highlighted**, ordenar así y guardar:
   1. Destacado del mes
   2. Acabas de llegar
   3. Cabecera (la tarjeta «ESN Sevilla»)
5. Comprobar la portada en escritorio y en móvil.

Los enlaces del bloque son relativos (`esncard`, `buddy-program`,
`eventos_esn`), así que funcionan igual en local y en producción.
