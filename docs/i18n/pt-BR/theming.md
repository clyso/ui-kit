# Temas e densidade

Três temas: `light`, `dark` e `hc` (alto contraste). Três densidades:
`compact`, `cozy` e `comfortable`. Nem o tema nem a densidade são props de
componente: os dois são atributos em um elemento ancestral, então o
componente lê as variáveis CSS resultantes e nunca sabe qual tema está
ativo.

## Mudando de qualquer lugar

```ts
import { useDensity, useTheme } from '@clyso/ui-kit';

const { theme, setTheme, resetTheme } = useTheme();
const { density, setDensity } = useDensity();

setTheme('dark'); // remembered for the next visit
resetTheme(); // forget the choice and follow the system again
setDensity('compact');
```

`theme` e `density` são somente leitura. Escrever neles ignoraria a escolha
salva e entraria em conflito com um provider restrito a uma parte da
página; por isso, use os setters.

## Sem flash do tema claro ao carregar

O tema é definido quando o app inicia; por isso, em uma página com o
sistema no modo escuro, ou com a escolha escura salva, o tema claro aparece
por um instante antes. `themeScript()` retorna um pequeno script que define
o tema e a densidade no `<html>` antes de o app rodar, do mesmo jeito que o
kit fará depois: ele lê a mesma escolha salva e, quando não há nenhuma,
segue o sistema. Coloque-o no início do `<head>` da página; com o Vite:

```ts
// vite.config.ts
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';
import { themeScript } from '@clyso/ui-kit/theme-script';

export default defineConfig({
  plugins: [
    vue(),
    {
      name: 'theme-script',
      transformIndexHtml: () => [
        { tag: 'script', children: themeScript(), injectTo: 'head-prepend' },
      ],
    },
  ],
});
```

Importe-o do pacote em vez de copiar o texto dele: assim ele acompanha as
chaves de armazenamento e os temas do kit. Uma Content Security Policy que
proíbe scripts inline precisa do hash dele ou de um nonce.

## Parte de uma página em outro tema

Um painel escuro em uma página clara, ou um widget incorporado onde você
não pode mexer no `<html>`:

```vue
<CConfigProvider theme="dark" target="self">
  <Panel />
</CConfigProvider>
```

## O que a densidade muda

Os controles `md` (botões, campos) têm 30, 36 ou 44 px de altura em
`compact`, `cozy` e `comfortable`, e os espaçamentos internos, as linhas de
tabela e o texto acompanham. Os tamanhos fixos, como os `sm`, `lg` ou
`touch` de um botão, ficam iguais em todas as densidades.

## Estilizando a sua própria marcação

Leia os mesmos tokens que os componentes leem, e a sua marcação acompanha
todos os temas e densidades sem nenhum esforço:

```css
.my-panel {
  padding: var(--space-6);
  color: var(--fg-1);
  background: var(--card-bg);
  border: var(--bw-hair) solid var(--card-border);
  border-radius: var(--radius-md);
}
```

Nunca escreva uma cor ou um tamanho literal. Se um valor de que você
precisa não tem token, isso é uma lacuna do design system: reporte-a em vez
de fixar o valor no código.

Os tokens que você mais vai usar:

| O quê       | Tokens                                                                      |
| ----------- | --------------------------------------------------------------------------- |
| Texto       | `--fg-1` (principal), `--fg-2` (corpo), `--fg-3` (atenuado)                 |
| Fundos      | `--bg` (página), `--card-bg`, `--bg-deep`                                   |
| Linhas      | `--border`, `--card-border`, `--line`                                       |
| Status      | `--success`, `--warning`, `--error`, `--info`, e `-ink`, `-tint` de cada um |
| Espaçamento | `--space-1` … `--space-12` (passos de 4 px)                                 |
| Densidade   | `--d-input-h`, `--d-text-base`, `--d-cell-py`, `--d-cell-px`                |
| Tipografia  | `--font-sans`, `--font-mono`, `--fs-xs` … `--fs-h1`                         |

A lista completa está no `src/tokens/colors_and_type.css`, copiado do
design system.

## A fonte dos títulos

Os títulos (`CTitle`, `--font-display`) usam a NeueMachina (PP Neue
Machina, da Pangram Pangram), uma fonte paga: o kit a indica pelo nome, mas
não distribui o arquivo. Um app que tem a licença coloca o woff2 entre os
próprios assets e o declara uma vez, com o nome que o kit espera:

```css
@font-face {
  font-family: 'NeueMachina';
  font-weight: 400 700;
  font-display: swap;
  src: url('./fonts/NeueMachina.woff2') format('woff2');
}
```

Sem ela, os títulos ficam em Noto Sans, que já vem com o kit.

## O que a folha de estilos define na página

`@clyso/ui-kit/styles` traz a base do design system além dos componentes, e
o alcance dela vai além deles:

| O quê                                                                                | Onde                                            |                                                                                                                     |
| ------------------------------------------------------------------------------------ | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| A fonte, o tamanho e a altura de linha dela, a cor do texto, o fundo                 | `html`, `body`                                  | o texto e a página do design system                                                                                 |
| `box-sizing: border-box`; sem margem em volta da página                              | cada elemento; `body`                           | o tamanho de uma caixa inclui o preenchimento e a borda; a parte que precisar de `content-box` o define em si mesma |
| A fonte de destaque, o peso e a margem; a fonte de texto e a margem                  | `h1`–`h5`; `p`; `code`, `kbd`, `pre`            |                                                                                                                     |
| A cor dos links, sem sublinhado                                                      | `a`                                             |                                                                                                                     |
| Uma barra de rolagem fina, nas cores do tema                                         | todos os elementos                              | a do sistema tem 17 px de largura no Windows                                                                        |
| Animações e transições reduzidas a um instante, com `prefers-reduced-motion: reduce` | todos os elementos, inclusive os do próprio app | o design system exige isso de todo produto                                                                          |
| Variáveis sem prefixo: `--primary`, `--bg`, `--fg-1`, `--space-4`…                   | `:root`                                         | os nomes do próprio design system                                                                                   |

Uma regra do próprio app com mais especificidade vence todas elas:
`.article a { … }` vence `a`. Uma animação que precisa continuar para quem
pede menos movimento, como a de um spinner, define a duração com
`!important` em um bloco `prefers-reduced-motion` próprio, como faz o
`CSpinner`. Sob essa regra nenhuma transição roda, então nenhum
`transitionend` é disparado: o código do app que espera por ele também
precisa seguir em frente quando o `transition-duration` do elemento é `0s`,
como faz o `<Transition>` do Vue; já um `animationend` continua chegando.
Uma variável do app com o mesmo nome de uma do design system precisa
receber outro nome.
