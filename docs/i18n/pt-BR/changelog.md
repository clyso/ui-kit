# Changelog

## 2.0.0-alpha.2

`2026-12-16`

### Breaking changes

- Removidos `CHART_LABELS`, `changesInEnglish`, `foldInEnglish` e `shortcutsInEnglish`; use `en` e `extendLocale`.

### Novidades

- Dez idiomas: `locale` no `CConfigProvider`, `setLocale`, `extendLocale`, `useLocale`, `plural`.
- Novo `CLanguagePicker`.
- Novo `CPlayer`.
- Novo `CDashboard`.
- Novos `CSplitter` e `CSplitterPanel`.
- Novos `CStack` e `CSpace`.
- Novo `CCodeEditor`.
- Novos `CCoverPage` e `CSignInPage`.
- Novos ícones `building`, `globe`, `grip-vertical`, `panel-left-open`, `panel-left-close`, `rewind` e `fast-forward`.
- `CCodeBlock`, `CCodeEditor` e `CDiffView` destacam a sintaxe de 33 linguagens (`CODE_LANGUAGES`).
- `CDataTable` ganha `virtualScroll`, `rowContextMenu` e `v-model:column-widths`.
- `CTree` e `CTreeSelect` ganham `virtualScroll`.
- `CTreeSelect` ganha `checkStrictly`.
- `CSelect` ganha `virtualScroll`, `remote` e o evento `search`.
- `CSelect` e `CDropdown` ganham o slot `#icon`.
- `placement` do `CDropdown` ganha `top-start` e `top-end`.
- `CColumnPicker` ganha `draggable` e `size`.
- `CSidebar` ganha `collapsedWidth`, `collapsible`, `hotkey` e `v-model:expanded-keys`.
- `CSlider` ganha `showTooltip`, `formatTooltip` e os tokens `--slider-thumb-scale` e `--slider-hover-band`.
- `CLineChart` ganha `timestamps`, `fill`, `v-model:zoom`, `group` e até cinco séries.
- `CBarChart` ganha `series`.
- Os gráficos usam os tokens `--chart-palette-1`…`5`.
- `CTabs` ganha `activationMode`.
- `configureToasts` ganha `placement`; `useToast` e `useDialog` recebem o contexto do app.
- `CAlert` ganha `banner`.
- `CLoading` ganha `fullscreen` e o slot `#indicator`.
- `CProgress` ganha `steps`.
- `CGreetingBanner` ganha `animated`.
- `CLedger` ganha `loading`; `CCollapseTransition` ganha `disabled`; `CStatCard` ganha `locale`.
- `CButton` ganha `info`, `success` e `warning` em `soft` e `ghost`.
- Os tipos das props aceitam os atributos nativos do elemento, para `strictTemplates`.
- A folha de estilos aplica `box-sizing: border-box` a cada elemento e tira a margem de `body`.

### Correções

- `CInput` e `CTextarea` preservam a composição do IME.
- `CDateTimePicker` abre o painel de celular abaixo de 768 px.
- O valor do `CSlider` acompanha `range` quando ele muda.
- `CForm` mantém o foco enquanto salva.
- `CModal`, `CDrawer`, `CCommandPalette`, `CDialog` e `CShortcutOverlay` são renderizados abertos no servidor, devolvem o foco, fecham dentro de `KeepAlive` e repassam `id`, `class`, `style`, `data-*` e `aria-*` ao diálogo.
- `CSelect` mantém o rótulo de um valor escolhido quando `options` muda.
- `CSidebar` marca a página atual depois de uma primeira navegação que falhou.
- `CResult` mostra a linha ativa em modo de cores forçadas.
- O título do `CGreetingBanner` é um `h1` por padrão.
- `CTooltip` acompanha o gatilho quando o texto muda.
- `CCard` mantém o espaçamento inferior abaixo de uma descrição sem conteúdo.
- `CFooter` com `centered` mantém links e detalhes em uma só linha em telas largas.
- `CInput`, `CTextarea`, `CSelect`, `CTreeSelect` e `CTagInput` mantêm as próprias cores quando o navegador os preenche automaticamente.
- `CHeader` dá a um botão fantasma com texto no final as margens laterais de um botão só com ícone.
- `CButton` mostra `label` como texto quando não tem ícone nem texto.
- O ícone `dns` é lido como DNS.

## 2.0.0-alpha.1

`2026-12-02`

- Primeira versão da v2: 91 componentes em Vue 3.5, três temas, três densidades, renderização no servidor.
