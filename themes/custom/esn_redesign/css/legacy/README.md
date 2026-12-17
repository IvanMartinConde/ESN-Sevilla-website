# CSS heredado de Asset Injector

Estos archivos estaban guardados en la base de datos de Drupal con el módulo
**Asset Injector** (*Configuración → Desarrollo → Asset Injector → CSS*).
Se han movido aquí sin cambiar nada, para que todo el estilo de la web esté
en el tema y en git.

- Se cargan en todas las páginas, después de `global-styling`, en el mismo
  orden en que los cargaba Asset Injector. Si cambias el orden en
  `esn_redesign.libraries.yml`, unas reglas pueden pisar a otras.
- Algunas reglas usan imágenes de la carpeta raíz `themes/`
  (`/themes/cabecera.jpg`, etc.). No borres esas imágenes mientras se usen.
- La idea es ir pasando estas reglas a los CSS principales del tema
  (`header.css`, `events.css`…) y vaciar esta carpeta poco a poco.

| Archivo                  | Inyector original (id) |
|--------------------------|------------------------|
| quienes-somos.css        | `_quienes_somos_`      |
| actividades-de-esn.css   | `actividades_de_esn`   |
| blog.css                 | `blog_`                |
| blog-de-silvio.css       | `blog_de_silvio`       |
| cabecera.css             | `cabecera`             |
| causas.css               | `causas`               |
| conocer-sevilla.css      | `conocer_sevilla`      |
| discount-ppage.css       | `discount_ppage`       |
| esn-goes-to.css          | `esn_goes_to`          |
| esncard.css              | `esncard`              |
| fuente-kelson.css        | `fuente_kelson`        |
| gateways.css             | `gateways`             |
| google-translate.css     | `google_translate`     |
| mapa.css                 | `mapa`                 |
| menu-supperfish.css      | `menu_supperfish`      |
| news-blog-silvio.css     | `news_blog_silvio`     |
| pagina-principal.css     | `pagina_principal`     |
| partners-transaccion.css | `partners_transaccion` |
| semana-santa.css         | `semana_santa`         |
| viajes-de-esn.css        | `viajes_de_esn`        |

## Inyectores que no se han migrado

`pagina_responsive`, `partners_footer` y `s` (HEADER) solo se cargaban con el
tema **Bartik** activo. Con `esn_redesign` ya no se aplicaban, así que no
se han copiado. Siguen en la base de datos, desactivados.

## Al subirlo a producción

1. Sube el tema actualizado.
2. En el panel de la web real, desactiva los 20 inyectores CSS de la tabla
   (desmarca "Activo" en cada uno; no hace falta borrarlos).
3. Vacía la caché.

Si desactivas los inyectores antes de subir el tema, la web se verá sin esos
estilos hasta que lo subas. Si subes el tema y no los desactivas, cada regla
se cargará dos veces (no se rompe nada, pero sobra).
