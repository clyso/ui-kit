# Changelog

## 2.0.0-alpha.2

`2026-12-16`

### Modifiche incompatibili

- Rimossi `CHART_LABELS`, `changesInEnglish`, `foldInEnglish` e `shortcutsInEnglish`; usa `en` ed `extendLocale`.

### Novità

- Dieci nuove lingue: `CConfigProvider` `locale`, `setLocale`, `extendLocale`, `useLocale`, `plural`.
- Nuovo `CLanguagePicker`.
- Nuovo `CPlayer`.
- Nuovo `CDashboard`.
- Nuovi `CSplitter` e `CSplitterPanel`.
- Nuovi `CStack` e `CSpace`.
- Nuovo `CCodeEditor`.
- Nuovi `CCoverPage` e `CSignInPage`.
- Nuove icone `building`, `globe`, `grip-vertical`, `panel-left-open`, `panel-left-close`, `rewind` e `fast-forward`.
- `CCodeBlock`, `CCodeEditor` e `CDiffView` evidenziano la sintassi di 33 linguaggi (`CODE_LANGUAGES`).
- `CDataTable` aggiunge `virtualScroll`, `rowContextMenu` e `v-model:column-widths`.
- `CTree` e `CTreeSelect` aggiungono `virtualScroll`.
- `CTreeSelect` aggiunge `checkStrictly`.
- `CSelect` aggiunge `virtualScroll`, `remote` e l’evento `search`.
- `CSelect` e `CDropdown` aggiungono lo slot `#icon`.
- `CDropdown` `placement` aggiunge `top-start` e `top-end`.
- `CColumnPicker` aggiunge `draggable` e `size`.
- `CSidebar` aggiunge `collapsedWidth`, `collapsible`, `hotkey` e `v-model:expanded-keys`.
- `CSlider` aggiunge `showTooltip`, `formatTooltip` e i token `--slider-thumb-scale` e `--slider-hover-band`.
- `CLineChart` aggiunge `timestamps`, `fill`, `v-model:zoom`, `group` e fino a cinque serie.
- `CBarChart` aggiunge `series`.
- I grafici usano i token `--chart-palette-1`…`5`.
- `CTabs` aggiunge `activationMode`.
- `configureToasts` aggiunge `placement`; `useToast` e `useDialog` ricevono il contesto dell’app.
- `CAlert` aggiunge `banner`.
- `CLoading` aggiunge `fullscreen` e lo slot `#indicator`.
- `CProgress` aggiunge `steps`.
- `CGreetingBanner` aggiunge `animated`.
- `CLedger` aggiunge `loading`; `CCollapseTransition` aggiunge `disabled`; `CStatCard` aggiunge `locale`.
- `CButton` aggiunge `info`, `success` e `warning` per `soft` e `ghost`.
- I tipi delle props accettano gli attributi nativi del loro elemento, per `strictTemplates`.
- Il foglio di stile imposta `box-sizing: border-box` su ogni elemento e toglie il margine di `body`.

### Correzioni

- `CInput` e `CTextarea` non interrompono più la composizione IME.
- `CDateTimePicker` apre il pannello per telefono sotto i 768 px.
- Il valore di `CSlider` segue `range` quando cambia.
- `CForm` mantiene il focus durante il salvataggio.
- `CModal`, `CDrawer`, `CCommandPalette`, `CDialog` e `CShortcutOverlay` vengono resi aperti sul server, riportano il focus dove si trovava, si chiudono dentro `KeepAlive` e passano `id`, `class`, `style`, `data-*` e `aria-*` alla finestra di dialogo.
- `CSelect` mantiene l’etichetta di un valore scelto quando cambiano le `options`.
- `CSidebar` segna la pagina corrente dopo una prima navigazione non riuscita.
- `CResult` mostra la riga attiva in modalità colori forzati.
- Il titolo di `CGreetingBanner` è un `h1` di default.
- `CTooltip` segue il suo trigger quando il testo cambia.
- `CCard` mantiene il padding inferiore sotto una descrizione senza contenuto.
- `CFooter` con `centered` tiene link e dettagli su una sola riga sugli schermi larghi.
- `CInput`, `CTextarea`, `CSelect`, `CTreeSelect` e `CTagInput` mantengono i propri colori quando il browser li compila automaticamente.
- `CHeader` dà a un pulsante ghost con testo alla sua fine i margini laterali di un pulsante con sola icona.
- `CButton` mostra `label` come testo quando non ha né icona né testo.
- L’icona `dns` si legge come DNS.

## 2.0.0-alpha.1

`2026-12-02`

- Prima release della v2: 91 componenti su Vue 3.5, tre temi, tre densità, rendering lato server.
