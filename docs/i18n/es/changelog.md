# Registro de cambios

## 2.0.0-alpha.2

`2026-12-16`

### Cambios incompatibles

- Se eliminan `CHART_LABELS`, `changesInEnglish`, `foldInEnglish` y `shortcutsInEnglish`; usa `en` y `extendLocale`.

### Novedades

- Se agregan diez idiomas: `CConfigProvider` `locale`, `setLocale`, `extendLocale`, `useLocale`, `plural`.
- Se agrega `CLanguagePicker`.
- Se agrega `CPlayer`.
- Se agrega `CDashboard`.
- Se agregan `CSplitter` y `CSplitterPanel`.
- Se agregan `CStack` y `CSpace`.
- Se agrega `CCodeEditor`.
- Se agregan `CCoverPage` y `CSignInPage`.
- Se agregan los iconos `building`, `globe`, `grip-vertical`, `panel-left-open`, `panel-left-close`, `rewind` y `fast-forward`.
- `CCodeBlock`, `CCodeEditor` y `CDiffView` resaltan 33 lenguajes (`CODE_LANGUAGES`).
- `CDataTable` agrega `virtualScroll`, `rowContextMenu` y `v-model:column-widths`.
- `CTree` y `CTreeSelect` agregan `virtualScroll`.
- `CTreeSelect` agrega `checkStrictly`.
- `CSelect` agrega `virtualScroll`, `remote` y el evento `search`.
- `CSelect` y `CDropdown` agregan el slot `#icon`.
- `CDropdown` agrega `top-start` y `top-end` a `placement`.
- `CColumnPicker` agrega `draggable` y `size`.
- `CSidebar` agrega `collapsedWidth`, `collapsible`, `hotkey` y `v-model:expanded-keys`.
- `CSlider` agrega `showTooltip`, `formatTooltip` y los tokens `--slider-thumb-scale` y `--slider-hover-band`.
- `CLineChart` agrega `timestamps`, `fill`, `v-model:zoom`, `group` y hasta cinco series.
- `CBarChart` agrega `series`.
- Los gráficos usan los tokens `--chart-palette-1`…`5`.
- `CTabs` agrega `activationMode`.
- `configureToasts` agrega `placement`; `useToast` y `useDialog` reciben el contexto de la aplicación.
- `CAlert` agrega `banner`.
- `CLoading` agrega `fullscreen` y el slot `#indicator`.
- `CProgress` agrega `steps`.
- `CGreetingBanner` agrega `animated`.
- `CLedger` agrega `loading`; `CCollapseTransition` agrega `disabled`; `CStatCard` agrega `locale`.
- `CButton` agrega `info`, `success` y `warning` en `soft` y `ghost`.
- Los tipos de las props aceptan los atributos nativos de su elemento, para `strictTemplates`.
- La hoja de estilos aplica `box-sizing: border-box` a cada elemento y quita el margen de `body`.

### Correcciones

- `CInput` y `CTextarea` respetan la composición IME.
- `CDateTimePicker` abre su panel de teléfono por debajo de 768 px.
- El valor de `CSlider` se adapta a `range` cuando esta cambia.
- `CForm` conserva el foco mientras guarda.
- `CModal`, `CDrawer`, `CCommandPalette`, `CDialog` y `CShortcutOverlay` se renderizan abiertos en el servidor, devuelven el foco, se cierran dentro de `KeepAlive` y pasan `id`, `class`, `style`, `data-*` y `aria-*` al diálogo.
- `CSelect` conserva la etiqueta de un valor elegido cuando cambian las `options`.
- `CSidebar` marca la página actual después de una primera navegación fallida.
- `CResult` muestra su fila activa en modo de colores forzados.
- El título de `CGreetingBanner` es un `h1` por defecto.
- `CTooltip` sigue a su disparador cuando cambia su texto.
- `CCard` conserva el relleno inferior bajo una descripción sin contenido.
- `CFooter` con `centered` mantiene sus enlaces y datos en una sola línea en pantallas anchas.
- `CInput`, `CTextarea`, `CSelect`, `CTreeSelect` y `CTagInput` mantienen sus colores cuando el navegador los autocompleta.
- `CHeader` da a un botón fantasma con texto al final los márgenes laterales de un botón solo con icono.
- `CButton` muestra `label` como texto cuando no tiene icono ni texto.
- El icono `dns` se lee como DNS.

## 2.0.0-alpha.1

`2026-12-02`

- Primera versión de v2: 91 componentes sobre Vue 3.5, tres temas, tres densidades y renderizado en el servidor.
