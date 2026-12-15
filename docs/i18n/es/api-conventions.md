# Convenciones de la API

Cada idea se llama igual en todos los componentes. Si escribes un componente
propio sobre el kit, usa los mismos nombres.

## Props

| Idea                                                                                                                   | Nombre                                                                     |
| ---------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Abierto o cerrado                                                                                                      | `show`, `v-model:show`                                                     |
| Cuánto espera antes de mostrarse y antes de ocultarse                                                                  | `showDelay`, `hideDelay`                                                   |
| El progreso, de 0 a 100                                                                                                | `percentage`                                                               |
| Un color según lo que significa: `neutral`, `primary`, `info`, `success`, `warning`, `error`                           | `color`                                                                    |
| El aspecto de un botón: `solid`, `outline`, `soft`, `ghost`, `link`                                                    | `variant`                                                                  |
| El estado de un proceso: un paso, un archivo                                                                           | `status`                                                                   |
| De qué clase es la cosa, incluido el tipo HTML de un botón o de un campo                                               | `type`                                                                     |
| El énfasis del texto: `default`, `strong`, `muted` (`CText`)                                                           | `tone`                                                                     |
| El texto que se ve en pantalla                                                                                         | `label`                                                                    |
| Un nombre que solo lee el lector de pantalla                                                                           | `aria-label`                                                               |
| Un texto predefinido que se ve en pantalla                                                                             | `…Text`: `emptyText`, `confirmText`                                        |
| Un nombre predefinido que solo lee el lector de pantalla                                                               | `…Label`: `closeLabel`, `clearLabel`                                       |
| Lo que muestra una lista: páginas, pestañas, pasos, enlaces                                                            | `items`                                                                    |
| Lo que ofrece un selector                                                                                              | `options`                                                                  |
| Los registros: filas, nodos, mediciones                                                                                | `data`                                                                     |
| Las series de un gráfico: las líneas de un gráfico de líneas; los nombres de los valores de cada grupo de barras       | `series`                                                                   |
| El momento de cada medición, en ms, para un eje temporal                                                               | `timestamps`                                                               |
| El periodo ampliado en un eje temporal, `[from, to]`                                                                   | `v-model:zoom`                                                             |
| Gráficos que comparten un mismo cursor: el mismo nombre en cada uno                                                    | `group`                                                                    |
| El valor actual                                                                                                        | `v-model`                                                                  |
| El elemento elegido de una lista                                                                                       | `v-model:selectedKey`                                                      |
| Filas marcadas con un checkbox                                                                                         | `checkable`, `v-model:checkedKeys`; en una tabla, `v-model:checkedRowKeys` |
| Un checkbox que solo afecta a su fila: la carpeta se marca sola y su contenido queda como estaba                       | `checkStrictly`                                                            |
| Filas expandidas                                                                                                       | `v-model:expandedKeys`; en una tabla, `v-model:expandedRowKeys`            |
| Elementos que se reordenan arrastrándolos (`draggable` en Element, Naive y Ant)                                        | `draggable`                                                                |
| Solo se renderizan las filas visibles, para cuando hay miles                                                           | `virtualScroll`                                                            |
| Al escribir se oculta lo que no coincide                                                                               | `filterable`                                                               |
| Al escribir se busca sin ocultar nada (la salida de un terminal)                                                       | `searchable`                                                               |
| El texto escrito                                                                                                       | `v-model:search`                                                           |
| Tu propia lógica de coincidencia                                                                                       | `filterMethod`                                                             |
| Mostrar el control de un filtro; la categoría elegida                                                                  | `showFilter`; `v-model:filter`                                             |
| El texto del estado vacío; el de un filtro sin coincidencias                                                           | `emptyText`; `noMatchText`, `noMatchDescription`                           |
| Una línea bajo el título                                                                                               | `description`                                                              |
| Una línea pequeña al pie                                                                                               | `note`                                                                     |
| Hacia dónde se colocan los elementos: `horizontal`, `vertical` (los elementos de un Stack, los paneles de un Splitter) | `direction`                                                                |
| El tamaño de un panel, en píxeles o en porcentaje; sus límites                                                         | `v-model:size`; `min`, `max`                                               |
| Un panel que se contrae del todo y vuelve a abrirse                                                                    | `collapsible`                                                              |
| El elemento que se renderiza                                                                                           | `tag`                                                                      |
| Cuántas líneas se muestran antes de cortar el texto                                                                    | `lineClamp`                                                                |
| La clave de un elemento                                                                                                | `Key`: un string o un número                                               |

Cinco nombres tienen un solo significado cada uno, pero distinto del que tienen
en otros sitios:

- `size` es el tamaño del componente en la escala (`sm`, `md`, `lg`), salvo el
  `size` de un archivo en `CUploadItem`, que se mide en bytes, igual que
  `File.size`.
- `danger` en `CModal`, `CDialog` y `CPopconfirm` es un comportamiento (un
  diálogo de alerta con el foco en Cancelar), no un color. Un botón destructivo
  es `solid` u `outline` con `color="error"` (en `soft` y `ghost`, `error` es el
  color de un fallo: el botón Reintentar de una alerta de error).
- `title` es el texto de un encabezado: el de un paso, un ancla, una tarjeta o
  un diálogo. El texto de un elemento de lista es `label`.
- `steps` en `CProgress` es un número: los segmentos en que se divide su barra
  (como en `Progress` de Ant). Una lista de pasos es `items`.
- `group` en `CLineChart` es un string: el nombre que comparten los gráficos con
  un mismo cursor. Un grupo de elementos es `{ key, label, children }`.

## Campos de los elementos

Un grupo es `{ key, label, children }`; un elemento tiene `key` y `label`, y un
paso o un ancla, `title`. El texto al final de una fila de un árbol es `suffix`.

## Eventos

`update:<model>` para cada `v-model`; `select` cuando se elige un elemento;
`clear`, `remove`, `confirm` y `cancel`; `load-more` cuando se acerca el final
de una lista (un log que carga líneas más antiguas emite `load-older`, porque
las agrega arriba). La barra que se arrastra entre paneles emite `resize-start`,
`resize` y `resize-end`, y un panel que se contrae o se vuelve a abrir emite
`collapse` (como `Splitter` de Element Plus).

## Slots

| Lugar                                                                                            | Nombre                |
| ------------------------------------------------------------------------------------------------ | --------------------- |
| La parte superior y la parte inferior de un bloque                                               | `#header`, `#footer`  |
| Los botones de un bloque, dentro de su texto (una alerta, un resultado, un encabezado de página) | `#actions`            |
| El final de la línea de un encabezado                                                            | `#extra`              |
| Antes y después del valor en un campo; al final de una fila                                      | `#prefix`, `#suffix`  |
| Un título o una etiqueta con marcado                                                             | `#title`, `#label`    |
| El contenido de un overlay con marcado                                                           | `#content`            |
| El estado vacío; el de un filtro sin coincidencias                                               | `#empty`, `#no-match` |
