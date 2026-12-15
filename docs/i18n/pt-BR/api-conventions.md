# Convenções da API

Cada ideia tem um único nome, o mesmo em todos os componentes. Se você
escrever um componente próprio em cima do kit, use esses mesmos nomes.

## Props

| Ideia                                                                                                         | Nome                                                                        |
| ------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| Aberto ou fechado                                                                                             | `show`, `v-model:show`                                                      |
| A espera antes de aparecer e antes de sumir                                                                   | `showDelay`, `hideDelay`                                                    |
| Quanto já avançou, de 0 a 100                                                                                 | `percentage`                                                                |
| Uma cor pelo que ela significa: `neutral`, `primary`, `info`, `success`, `warning`, `error`                   | `color`                                                                     |
| A aparência de um botão: `solid`, `outline`, `soft`, `ghost`, `link`                                          | `variant`                                                                   |
| O estado de um processo: de uma etapa, de um arquivo                                                          | `status`                                                                    |
| Que tipo de coisa é, incluindo o tipo HTML de um botão ou de um campo                                         | `type`                                                                      |
| A ênfase do texto: `default`, `strong`, `muted` (`CText`)                                                     | `tone`                                                                      |
| O texto que aparece na tela                                                                                   | `label`                                                                     |
| Um nome que só o leitor de tela lê                                                                            | `aria-label`                                                                |
| Um texto embutido que aparece na tela                                                                         | `…Text`: `emptyText`, `confirmText`                                         |
| Um nome embutido que só o leitor de tela lê                                                                   | `…Label`: `closeLabel`, `clearLabel`                                        |
| O que uma lista mostra: páginas, abas, etapas, links                                                          | `items`                                                                     |
| O que um seletor oferece                                                                                      | `options`                                                                   |
| Os registros: linhas, nós, medições                                                                           | `data`                                                                      |
| As séries de um gráfico: as linhas de um gráfico de linhas; os nomes dos valores de uma barra agrupada        | `series`                                                                    |
| O instante de cada medição, em ms, para um eixo de tempo                                                      | `timestamps`                                                                |
| O período que o zoom mostra em um eixo de tempo, `[from, to]`                                                 | `v-model:zoom`                                                              |
| Gráficos que compartilham um cursor: o mesmo nome em cada um                                                  | `group`                                                                     |
| O valor atual                                                                                                 | `v-model`                                                                   |
| O item escolhido de uma lista                                                                                 | `v-model:selectedKey`                                                       |
| Linhas marcadas com um checkbox                                                                               | `checkable`, `v-model:checkedKeys`; em uma tabela, `v-model:checkedRowKeys` |
| Um checkbox que vale só para a sua linha: a pasta é marcada sozinha, e o conteúdo dela fica como está         | `checkStrictly`                                                             |
| Linhas expandidas                                                                                             | `v-model:expandedKeys`; em uma tabela, `v-model:expandedRowKeys`            |
| Itens que mudam de ordem quando arrastados (o `draggable` do Element, do Naive e do Ant)                      | `draggable`                                                                 |
| Só as linhas visíveis são renderizadas, para quando há milhares delas                                         | `virtualScroll`                                                             |
| Digitar esconde o que não corresponde                                                                         | `filterable`                                                                |
| Digitar encontra o texto sem esconder nada (a saída de um terminal)                                           | `searchable`                                                                |
| O texto digitado                                                                                              | `v-model:search`                                                            |
| A sua própria lógica de correspondência                                                                       | `filterMethod`                                                              |
| O controle de filtro visível; a categoria escolhida                                                           | `showFilter`; `v-model:filter`                                              |
| O texto do estado vazio; o de um filtro que não encontra nada                                                 | `emptyText`; `noMatchText`, `noMatchDescription`                            |
| Uma linha abaixo do título                                                                                    | `description`                                                               |
| Uma linha pequena na parte de baixo                                                                           | `note`                                                                      |
| A direção em que os itens seguem: `horizontal`, `vertical` (os itens de uma pilha, os painéis de um splitter) | `direction`                                                                 |
| O tamanho de um painel, em pixels ou em porcentagem; os limites dele                                          | `v-model:size`; `min`, `max`                                                |
| Um painel que se recolhe por completo e volta a abrir                                                         | `collapsible`                                                               |
| O elemento renderizado                                                                                        | `tag`                                                                       |
| Quantas linhas aparecem antes de o texto ser truncado                                                         | `lineClamp`                                                                 |
| A chave de um item                                                                                            | `Key`: uma string ou um número                                              |

Cinco nomes têm um único significado cada, mas não o mesmo que costumam ter
em outros lugares:

- `size` é o tamanho do componente na escala (`sm`, `md`, `lg`), exceto no
  `CUploadItem`: lá, o `size` de um arquivo é em bytes, como em `File.size`.
- `danger` no `CModal`, no `CDialog` e no `CPopconfirm` é um comportamento
  (um diálogo de alerta, com o foco em “Cancelar”), não uma cor. Um botão
  destrutivo é `solid` ou `outline` com `color="error"`; em `soft` e
  `ghost`, `error` é a cor de uma falha, como a de um “Tentar novamente”
  dentro de um alerta de erro.
- `title` é o texto de um título: o de uma etapa, de uma âncora, de um card,
  de um diálogo. O texto de um item de lista é `label`.
- `steps` no `CProgress` é um número: a quantidade de segmentos em que a
  barra é dividida (como no `Progress` do Ant). Uma lista de etapas é
  `items`.
- `group` no `CLineChart` é uma string: o nome dos gráficos que compartilham
  um cursor. Um grupo de itens é `{ key, label, children }`.

## Campos dos itens

Um grupo é `{ key, label, children }`. Um item tem `key` e `label`; uma
etapa e uma âncora têm `title`. Em uma linha de árvore, o texto no final é
`suffix`.

## Eventos

`update:<model>` para cada `v-model`; `select` quando um item é escolhido;
`clear`, `remove`, `confirm` e `cancel`; `load-more` quando o fim de uma
lista está perto (um log que carrega linhas mais antigas emite
`load-older`, porque ele as adiciona no topo). A barra arrastada entre os
painéis emite `resize-start`, `resize` e `resize-end`, e um painel
recolhido ou aberto emite `collapse` (como no `Splitter` do Element Plus).

## Slots

| Lugar                                                                                         | Nome                  |
| --------------------------------------------------------------------------------------------- | --------------------- |
| A parte de cima e a parte de baixo de um bloco                                                | `#header`, `#footer`  |
| Os botões de um bloco, dentro do texto dele (um alerta, um resultado, o header de uma página) | `#actions`            |
| O fim da linha de um título                                                                   | `#extra`              |
| Antes e depois do valor em um campo; no fim de uma linha                                      | `#prefix`, `#suffix`  |
| Um título ou um rótulo com marcação                                                           | `#title`, `#label`    |
| O conteúdo de um overlay, com marcação                                                        | `#content`            |
| O estado vazio; o de quando nada corresponde                                                  | `#empty`, `#no-match` |
