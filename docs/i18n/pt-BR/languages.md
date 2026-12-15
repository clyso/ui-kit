# Idiomas

As palavras do próprio kit — o “Limpar” de um select, o estado vazio de uma
tabela, o que um leitor de tela anuncia em um botão de fechar — vêm de um
**locale**. O inglês já vem embutido; um app que mostra outro idioma passa
esse idioma ao kit uma única vez, na raiz.

## Escolhendo o idioma

```vue
<script setup lang="ts">
  import { CConfigProvider } from '@clyso/ui-kit';
  import { de } from '@clyso/ui-kit/i18n/de';
</script>

<template>
  <CConfigProvider :locale="de">
    <App />
  </CConfigProvider>
</template>
```

Cada idioma é um módulo separado: o app leva só os que importa. Datas e
números seguem o `code` do locale (`de`: 14.12.2026, 1.234,5). Sem um locale
definido, as palavras ficam em inglês, e datas e números são escritos no
idioma do navegador.

Para trocar de idioma em tempo de execução, vincule o `locale` do provider
a um valor que o app altera — quem faz a escolha é o `CLanguagePicker` no
header:

```vue
<script setup lang="ts">
  import { computed, ref } from 'vue';
  import { CConfigProvider, CLanguagePicker, en } from '@clyso/ui-kit';
  import { de } from '@clyso/ui-kit/i18n/de';

  const LOCALES = { en, de };
  const language = ref<keyof typeof LOCALES>('en');
  const locale = computed(() => LOCALES[language.value]);
</script>

<template>
  <CConfigProvider :locale="locale">
    <CLanguagePicker
      v-model="language"
      :languages="Object.keys(LOCALES)"
    />
  </CConfigProvider>
</template>
```

Um app sem `CConfigProvider` na raiz chama `setLocale(de)` uma vez. Um
provider com `target="self"` e um `locale` próprio coloca uma parte da
página em outro idioma.

## Alterando algumas palavras

Uma prop que define uma palavra (`clearLabel`, `emptyText`) a altera em um
único componente. Para o app inteiro, o `extendLocale` altera palavras de um
locale e mantém as demais:

```ts
import { en, extendLocale } from '@clyso/ui-kit';

export const locale = extendLocale(en, {
  dataTable: { empty: 'No volumes yet' },
});
```

## Em um componente do kit

Toda palavra que um componente mostra ou lê em voz alta fica na seção dele
no locale em inglês, `src/i18n/en/` (`select`, `dataTable`; `common` para
as palavras que vários compartilham, cada uma com um único significado). O
componente a lê com `useLocale()`; a prop que define a palavra continua
existindo, é `undefined` por padrão e tem prioridade quando informada:

```ts
const locale = useLocale();
const clear = computed(() => props.clearLabel ?? locale.value.common.clear);
```

Uma palavra com número é uma função, `(count: number) => string`, para que
cada idioma a escreva do seu jeito; `plural(code, count, forms)` escolhe a
forma pelas regras do idioma. Uma data ou um número que o componente
escreve usa `useLocaleCode()`: o idioma do app ou, enquanto o app não
definir nenhum, o do navegador. Cada chave tem um comentário dizendo onde a
palavra aparece: é isso que o tradutor lê.
