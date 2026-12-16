# История изменений

## 2.0.0-alpha.2

`unreleased`

### Несовместимые изменения

- Удалены `CHART_LABELS`, `changesInEnglish`, `foldInEnglish` и `shortcutsInEnglish`; используйте `en` и `extendLocale`.

### Новые возможности

- Добавлены десять языков: `locale` у `CConfigProvider`, `setLocale`, `extendLocale`, `useLocale`, `plural`.
- Добавлен `CLanguagePicker`.
- Добавлен `CPlayer`.
- Добавлен `CDashboard`.
- Добавлены `CSplitter` и `CSplitterPanel`.
- Добавлены `CStack` и `CSpace`.
- Добавлен `CCodeEditor`.
- Добавлены `CCoverPage` и `CSignInPage`.
- Добавлены иконки `building`, `globe`, `grip-vertical`, `panel-left-open`, `panel-left-close`, `rewind` и `fast-forward`.
- `CCodeBlock`, `CCodeEditor` и `CDiffView` подсвечивают 33 языка (`CODE_LANGUAGES`).
- В `CDataTable` появились `virtualScroll`, `rowContextMenu` и `v-model:column-widths`.
- В `CTree` и `CTreeSelect` появился `virtualScroll`.
- В `CTreeSelect` появился `checkStrictly`.
- В `CSelect` появились `virtualScroll`, `remote` и событие `search`.
- В `CSelect` и `CDropdown` появился слот `#icon`.
- `placement` у `CDropdown` принимает `top-start` и `top-end`.
- В `CColumnPicker` появились `draggable` и `size`.
- В `CSidebar` появились `collapsedWidth`, `collapsible`, `hotkey` и `v-model:expanded-keys`.
- В `CSlider` появились `showTooltip`, `formatTooltip` и токены `--slider-thumb-scale` и `--slider-hover-band`.
- В `CLineChart` появились `timestamps`, `fill`, `v-model:zoom`, `group` и поддержка до пяти серий.
- В `CBarChart` появился `series`.
- Графики используют токены `--chart-palette-1`…`5`.
- В `CTabs` появился `activationMode`.
- В `configureToasts` появился `placement`; `useToast` и `useDialog` принимают контекст приложения.
- В `CAlert` появился `banner`.
- В `CLoading` появились `fullscreen` и слот `#indicator`.
- В `CProgress` появился `steps`.
- В `CGreetingBanner` появился `animated`.
- В `CLedger` появился `loading`, в `CCollapseTransition` — `disabled`, в `CStatCard` — `locale`.
- `CButton` поддерживает цвета `info`, `success` и `warning` в вариантах `soft` и `ghost`.
- Типы пропсов включают нативные атрибуты элемента компонента — для `strictTemplates`.
- Стили задают `box-sizing: border-box` всем элементам и убирают внешний отступ у `body`.

### Исправления

- `CInput` и `CTextarea` больше не сбрасывают ввод через IME.
- `CDateTimePicker` открывает мобильную панель при ширине меньше 768 px.
- Значение `CSlider` подстраивается, когда меняется `range`.
- `CForm` не теряет фокус во время сохранения.
- `CModal`, `CDrawer`, `CCommandPalette`, `CDialog` и `CShortcutOverlay` отрисовываются открытыми на сервере, возвращают фокус, закрываются внутри `KeepAlive` и передают `id`, `class`, `style`, `data-*` и `aria-*` элементу диалога.
- `CSelect` сохраняет подпись выбранного значения, когда меняются `options`.
- `CSidebar` отмечает текущую страницу, даже если первый переход не удался.
- `CResult` показывает активную строку в режиме принудительных цветов (forced colors).
- Заголовок `CGreetingBanner` по умолчанию — `h1`.
- `CTooltip` следует за своим триггером, когда меняется его текст.
- `CCard` сохраняет нижний отступ под описанием, когда под ним нет содержимого.
- `CFooter` с `centered` на широком экране оставляет ссылки и сведения в одну строку.
- `CInput`, `CTextarea`, `CSelect`, `CTreeSelect` и `CTagInput` сохраняют свои цвета, когда браузер заполняет их сам.
- `CHeader` даёт кнопке-призраку с текстом в своём конце боковые отступы кнопки с одной иконкой.
- `CButton` без иконки и текста показывает `label` как текст.
- Иконка `dns` теперь читается как DNS.

## 2.0.0-alpha.1

`2026-12-02`

- Первый релиз v2: 91 компонент на Vue 3.5, три темы, три плотности, серверный рендеринг.
