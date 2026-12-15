# Tipografia

Todo título e todo texto de um app ganham a aparência da escala tipográfica
do kit por meio de dois componentes: `CTitle` para títulos e `CText` para
texto. Não defina à mão um tamanho de fonte, uma fonte ou uma cor de texto:
use o passo da escala mais próximo, para que o app inteiro pareça uma coisa
só.

## Títulos

O `CTitle` tem seis níveis. `level` escolhe o tamanho e também define a
tag, então a estrutura de títulos da página acompanha o nível.

| Nível | Tamanho | Tag  | Use para                                          |
| ----- | ------- | ---- | ------------------------------------------------- |
| `1`   | 26 px   | `h1` | O único título de uma página                      |
| `2`   | 22 px   | `h2` | Uma seção de uma página                           |
| `3`   | 20 px   | `h3` | Um bloco dentro de uma seção, um resultado grande |
| `4`   | 18 px   | `h4` | Um drawer, um resultado pequeno                   |
| `5`   | 16 px   | `h5` | Um modal, uma notificação                         |
| `6`   | 14 px   | `h6` | Um card                                           |

<!-- live: type-titles -->

```vue
<CTitle :level="2">Replication policies</CTitle>

<!-- The text font, for a heading that should not stand out -->
<CTitle :level="4" font="sans">Cluster health</CTitle>

<!-- A modal's title: looks like level 5, is an h2 -->
<CTitle :level="5" tag="h2">Pause replication?</CTitle>

<!-- A hero title: the display size, the tag still from the level -->
<CTitle :level="1" size="display">Good morning</CTitle>
```

`tag` define uma tag diferente da do nível quando a estrutura de títulos da
página pede (`h1`–`h6`, ou `span` para um título que não é um heading); o
tamanho continua sendo o do nível.

`font` é `accent` (a fonte de destaque, o padrão) ou `sans` (a fonte de
texto). `size` aceita qualquer tamanho em pixels, que substitui o do nível;
reserve-o para um título de abertura em destaque, como os 32 e 36 px do
banner de saudação.

## Texto

O `CText` é texto na escala do kit. O texto da interface tem 13 px, e o de
uma página também: o kit aplica esse tamanho a `body` e `p`. Os tamanhos
abaixo são os da densidade `cozy`; a `compact` deixa cada um 1 pixel menor,
a `comfortable`, 1 pixel maior, e nenhum fica abaixo de 10 px.

| Prop         | Tamanho | Use para                                                                   |
| ------------ | ------- | -------------------------------------------------------------------------- |
| `size="lg"`  | 15 px   | Um parágrafo para ler: uma ajuda, uma descrição abaixo do título da página |
| `size="md"`  | 13 px   | O texto da interface: é o padrão, não há o que escolher                    |
| `size="sm"`  | 12 px   | Texto secundário ao lado de algo: uma segunda linha, uma legenda           |
| `size="xs"`  | 11 px   | Metadados, não uma frase: um horário, uma contagem, uma dica               |
| `size="2xs"` | 10 px   | Dentro de uma tag ou de um badge, no eixo de um gráfico                    |
| `eyebrow`    | 10 px   | Um rótulo em maiúsculas acima de um bloco                                  |
| `mono`       | —       | Um id, uma versão, números em uma coluna                                   |

A regra: `md`, a menos que haja um motivo; um passo abaixo é texto
secundário, dois são metadados; `2xs` só em uma forma pequena ou em um
gráfico; `lg` só para um parágrafo.

Passos pequenos se distinguem pela cor, não pelo pixel de diferença.
`tone="muted"` deixa em cinza o que é secundário, `tone="strong"` realça o
que precisa se destacar, e `strong` coloca uma palavra em negrito. Texto
menor costuma ser `muted`.

| Prop            | Cor            | Use para                                      |
| --------------- | -------------- | --------------------------------------------- |
| `tone="strong"` | a mais intensa | Um nome, um número que precisa ser visto      |
| (padrão)        | a do contexto  | Todo o resto: assume a cor do lugar onde está |
| `tone="muted"`  | cinza          | Metadados, uma dica, o que é secundário       |

<!-- live: type-text -->

```vue
<CText tag="p" size="lg">Object lock keeps every version for 30 days.</CText>
<CText tone="strong">ceph-node-04</CText>
<CText size="xs" tone="muted">Updated 4 min ago</CText>
<CText eyebrow>Capacity by tier</CText>
<CText mono>req-7b4e2f9a-3c1d</CText>
```

O `CText` é um `span`; `tag="p"` o transforma em parágrafo, e `tag="div"`,
em bloco. Um parágrafo para ler fica em torno de 70 caracteres por linha:
quem define a largura é o layout.

## Links

Um link é um `CButton`:

- `variant="link" color="primary"` é um link dentro de uma frase, na cor de
  link.
- `variant="link"` é uma ação discreta, em cinza, ao lado de outro conteúdo:
  “Mostrar detalhes”, “Ver tudo”.

Os dois assumem o tamanho do texto em que estão.

## Código

Um id ou uma versão no meio do texto: `CText mono`. Um comando ou um
arquivo: `CCodeBlock`. Um atalho de teclado: `CKbd`.
