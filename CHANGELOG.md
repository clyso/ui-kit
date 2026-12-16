# Changelog

## 2.0.0-alpha.2

`unreleased`

### Breaking Changes

- Remove `CHART_LABELS`, `changesInEnglish`, `foldInEnglish` and `shortcutsInEnglish`; use `en` and `extendLocale`.

### Features

- Add ten languages: `CConfigProvider` `locale`, `setLocale`, `extendLocale`, `useLocale`, `plural`.
- Add `CLanguagePicker`.
- Add `CPlayer`.
- Add `CDashboard`.
- Add `CSplitter` and `CSplitterPanel`.
- Add `CStack` and `CSpace`.
- Add `CCodeEditor`.
- Add `CCoverPage` and `CSignInPage`.
- Add the `building`, `globe`, `grip-vertical`, `panel-left-open`, `panel-left-close`, `rewind` and `fast-forward` icons.
- `CCodeBlock`, `CCodeEditor` and `CDiffView` highlight 33 languages (`CODE_LANGUAGES`).
- `CDataTable` adds `virtualScroll`, `rowContextMenu` and `v-model:column-widths`.
- `CTree` and `CTreeSelect` add `virtualScroll`.
- `CTreeSelect` adds `checkStrictly`.
- `CSelect` adds `virtualScroll`, `remote` and the `search` event.
- `CSelect` and `CDropdown` add the `#icon` slot.
- `CDropdown` `placement` adds `top-start` and `top-end`.
- `CColumnPicker` adds `draggable` and `size`.
- `CSidebar` adds `collapsedWidth`, `collapsible`, `hotkey` and `v-model:expanded-keys`.
- `CSlider` adds `showTooltip`, `formatTooltip` and the `--slider-thumb-scale` and `--slider-hover-band` tokens.
- `CLineChart` adds `timestamps`, `fill`, `v-model:zoom`, `group` and up to five series.
- `CBarChart` adds `series`.
- Charts use the `--chart-palette-1`…`5` tokens.
- `CTabs` adds `activationMode`.
- `configureToasts` adds `placement`; `useToast` and `useDialog` take the app's context.
- `CAlert` adds `banner`.
- `CLoading` adds `fullscreen` and the `#indicator` slot.
- `CProgress` adds `steps`.
- `CGreetingBanner` adds `animated`.
- `CLedger` adds `loading`; `CCollapseTransition` adds `disabled`; `CStatCard` adds `locale`.
- `CButton` adds `info`, `success` and `warning` on `soft` and `ghost`.
- The stylesheet sets `box-sizing: border-box` on every element and no margin on `body`.
- Props types take the native attributes of their element, for `strictTemplates`.

### Fixes

- `CInput` and `CTextarea` keep IME composition.
- `CDateTimePicker` opens its phone panel below 768 px.
- `CSlider` value follows `range` when it changes.
- `CForm` keeps the focus while saving.
- `CModal`, `CDrawer`, `CCommandPalette`, `CDialog` and `CShortcutOverlay` render open on the server, return the focus, close inside `KeepAlive` and pass `id`, `class`, `style`, `data-*` and `aria-*` to the dialog.
- `CSelect` keeps a picked value's label when `options` change.
- `CSidebar` marks the current page after a failed first navigation.
- `CResult` shows its active row in forced colors.
- `CGreetingBanner` title is an `h1` by default.
- `CTooltip` follows its trigger when its text changes.
- `CCard` keeps its bottom padding under a description with no content.
- `CFooter` `centered` keeps its links and details in one line on wide screens.
- `CInput`, `CTextarea`, `CSelect`, `CTreeSelect` and `CTagInput` keep their colours when the browser autofills them.
- `CHeader` gives a ghost button with text at its end the side padding of an icon-only button.
- `CButton` shows `label` as its text when it has no icon or text.
- The `dns` icon reads as DNS.

## 2.0.0-alpha.1

`2026-12-02`

- First release of v2: 91 components on Vue 3.5, three themes, three densities, server rendering.
