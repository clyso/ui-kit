# Ícones

Um único conjunto de ícones de linha: grade de 24 unidades, traço de 1,5 com
pontas arredondadas, desenhados na cor do texto ao redor. O conjunto
pertence ao design system; a página CIcon do playground mostra cada ícone
com o nome dele, e o `COMPONENTS.md` lista os nomes.

## Usando um ícone

```vue
<CIcon name="refresh" />

<CButton icon="refresh">Refresh</CButton>
```

Só nomes do conjunto são aceitos. O TypeScript pega um erro de digitação
como `refesh`: o editor marca o erro e o build falha, então a página nunca
mostra um espaço vazio no lugar do ícone.

**Tamanhos.** `sm` (14) em botões e linhas densas, `md` (16) no meio do
texto (o padrão), `lg` (20) em linhas de tabela e listas, `xl` (24) quando
o ícone aparece sozinho, e `2xl`, `3xl` e `4xl` (32, 40, 48) para o ícone de
resultado de um card, de uma seção ou de uma página. `inherit` deixa o ícone
do tamanho do texto em que ele está. Dentro de um botão, quem escolhe o
tamanho é o botão.

**Cor.** Um ícone não tem cor própria; defina a `color` no texto ao redor.

**Significado.** Ao lado de um texto que diz a mesma coisa, o ícone é
decoração e fica oculto para leitores de tela. Quando ele estiver sozinho,
dê a ele um `aria-label`:

```vue
<CIcon name="warning" aria-label="Warning" />
```

Em um botão ou em uma linha de menu, o ícone fica antes do texto: a prop
`icon` o coloca ali, e nenhuma prop o coloca depois.

## Quando o ícone de que você precisa não está no conjunto

Você não precisa esperar ninguém. Adicione o ícone ao seu app, use-o e siga
em frente.

**1. Desenhe-o ou pegue-o do [Lucide](https://lucide.dev).** O Lucide é
desenhado na mesma grade, com as mesmas pontas arredondadas, então os ícones
dele combinam com os nossos. A licença dele (ISC) só exige que o aviso seja
mantido, então deixe um comentário indicando a origem.

O que faz um ícone combinar com o conjunto:

- uma grade de 24 × 24;
- linhas, não preenchimentos; uma pequena parte sólida é desenhada com
  `fill="currentColor"`;
- nenhum atributo `stroke`, `stroke-width` ou de cor: quem os define é o
  `CIcon`;
- só `<path>`, `<circle>`, `<rect>`, `<ellipse>`, `<line>`, `<polyline>`.

**2. Registre-o uma vez, na inicialização.** Mantenha todos os ícones
próprios do app em um único arquivo:

```ts
// src/icons.ts
import { registerIcons } from '@clyso/ui-kit';

declare module '@clyso/ui-kit' {
  interface IconRegistry {
    'crush-osd': true;
    gauge: true;
  }
}

registerIcons({
  'crush-osd': '<path d="M6 3h12v18H6z" /><path d="M9 17h6" />',
  // Lucide `gauge` (ISC)
  gauge: '<path d="m12 14 4-4" /><path d="M3.34 19a10 10 0 1 1 17.32 0" />',
});
```

```ts
// main.ts
import './icons';
```

A partir daí, `<CIcon name="gauge">` e `<CButton icon="gauge">` funcionam e
passam pela verificação de tipos como qualquer ícone do conjunto.

**3. Quando um segundo app quiser o mesmo ícone**, o lugar dele é o design
system. Peça ao designer que o adicione ao conjunto; quando ele estiver no
kit, apague-o dos apps. Se o nome continuar o mesmo, nada mais muda.

Ícones que só fazem sentido em um produto, como o `crush-osd` ou o
`crush-rack` da árvore CRUSH, ficam nesse produto para sempre.

## Substituindo um ícone do conjunto

O `registerIcons` também substitui um ícone do conjunto no seu app. Use isso
como correção rápida enquanto o design system não se atualiza, e não como
forma de mudar o estilo do conjunto.

## Para mantenedores: atualizando o conjunto

O conjunto é o `src/icons/icons.svg`, copiado do `assets/icons.svg` do
design system. Para trazer ícones novos:

1. Substitua os elementos `<symbol>` pelos do design system.
2. Rode `yarn icons:generate`. Ele reescreve o `src/icons/icons.ts`, que o
   `CIcon` lê, e o `yarn lint` falha enquanto você não fizer isso.
3. Rode `yarn docs:components` para que o `COMPONENTS.md` liste os nomes
   novos.

Um ícone errado se corrige no design system, não aqui.
