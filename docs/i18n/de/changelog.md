# Changelog

## 2.0.0-alpha.2

`2026-12-16`

### Breaking Changes

- `CHART_LABELS`, `changesInEnglish`, `foldInEnglish` und `shortcutsInEnglish` entfernt; verwenden Sie `en` und `extendLocale`.

### Neue Funktionen

- Zehn Sprachen hinzugefügt: `CConfigProvider` `locale`, `setLocale`, `extendLocale`, `useLocale`, `plural`.
- `CLanguagePicker` hinzugefügt.
- `CPlayer` hinzugefügt.
- `CDashboard` hinzugefügt.
- `CSplitter` und `CSplitterPanel` hinzugefügt.
- `CStack` und `CSpace` hinzugefügt.
- `CCodeEditor` hinzugefügt.
- `CCoverPage` und `CSignInPage` hinzugefügt.
- Icons `building`, `globe`, `grip-vertical`, `panel-left-open`, `panel-left-close`, `rewind` und `fast-forward` hinzugefügt.
- `CCodeBlock`, `CCodeEditor` und `CDiffView` färben 33 Sprachen ein (`CODE_LANGUAGES`).
- `CDataTable` erhält `virtualScroll`, `rowContextMenu` und `v-model:column-widths`.
- `CTree` und `CTreeSelect` erhalten `virtualScroll`.
- `CTreeSelect` erhält `checkStrictly`.
- `CSelect` erhält `virtualScroll`, `remote` und das Event `search`.
- `CSelect` und `CDropdown` erhalten den Slot `#icon`.
- `CDropdown` `placement` erhält `top-start` und `top-end`.
- `CColumnPicker` erhält `draggable` und `size`.
- `CSidebar` erhält `collapsedWidth`, `collapsible`, `hotkey` und `v-model:expanded-keys`.
- `CSlider` erhält `showTooltip`, `formatTooltip` und die Tokens `--slider-thumb-scale` und `--slider-hover-band`.
- `CLineChart` erhält `timestamps`, `fill`, `v-model:zoom`, `group` und bis zu fünf Datenreihen.
- `CBarChart` erhält `series`.
- Diagramme verwenden die Tokens `--chart-palette-1`…`5`.
- `CTabs` erhält `activationMode`.
- `configureToasts` erhält `placement`; `useToast` und `useDialog` übernehmen den Kontext der App.
- `CAlert` erhält `banner`.
- `CLoading` erhält `fullscreen` und den Slot `#indicator`.
- `CProgress` erhält `steps`.
- `CGreetingBanner` erhält `animated`.
- `CLedger` erhält `loading`; `CCollapseTransition` erhält `disabled`; `CStatCard` erhält `locale`.
- `CButton` erhält `info`, `success` und `warning` bei `soft` und `ghost`.
- Props-Typen übernehmen die nativen Attribute ihres Elements, für `strictTemplates`.
- Das Stylesheet setzt `box-sizing: border-box` auf jedes Element und entfernt den Rand von `body`.

### Fehlerbehebungen

- `CInput` und `CTextarea` erhalten die IME-Komposition.
- `CDateTimePicker` öffnet sein Smartphone-Panel unter 768 px.
- Der Wert von `CSlider` folgt `range`, wenn es sich ändert.
- `CForm` behält beim Speichern den Fokus.
- `CModal`, `CDrawer`, `CCommandPalette`, `CDialog` und `CShortcutOverlay` werden auf dem Server geöffnet gerendert, geben den Fokus zurück, schließen sich innerhalb von `KeepAlive` und reichen `id`, `class`, `style`, `data-*` und `aria-*` an den Dialog weiter.
- `CSelect` behält das Label eines ausgewählten Wertes, wenn sich `options` ändern.
- `CSidebar` markiert die aktuelle Seite nach einer fehlgeschlagenen ersten Navigation.
- `CResult` zeigt seine aktive Zeile im Modus „Erzwungene Farben“.
- Der Titel von `CGreetingBanner` ist standardmäßig eine `h1`.
- `CTooltip` folgt seinem Auslöser, wenn sich sein Text ändert.
- `CCard` behält den unteren Innenabstand unter einer Beschreibung ohne Inhalt.
- `CFooter` mit `centered` hält Links und Angaben auf breiten Bildschirmen in einer Zeile.
- `CInput`, `CTextarea`, `CSelect`, `CTreeSelect` und `CTagInput` behalten ihre Farben, wenn der Browser sie automatisch ausfüllt.
- `CHeader` gibt einem Ghost-Button mit Text an seinem Ende die seitlichen Abstände eines Buttons nur mit Icon.
- `CButton` zeigt `label` als Text, wenn er weder Icon noch Text hat.
- Das Icon `dns` wird als DNS vorgelesen.

## 2.0.0-alpha.1

`2026-12-02`

- Erste Version von v2: 91 Komponenten auf Vue 3.5, drei Themes, drei Dichten, Server-Rendering.
