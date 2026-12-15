# Idiomas

Las palabras propias del kit —el “Borrar” de un select, el estado vacío de una
tabla, lo que oye el lector de pantalla en un botón de cerrar— salen de un
**locale**. El inglés viene incluido; una aplicación que muestra otro idioma se
lo pasa al kit una sola vez, en su raíz.

## Elegir el idioma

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

Cada idioma es un módulo independiente, así que la aplicación solo incluye los
que importa. Las fechas y los números siguen el `code` del locale (`de`:
14.12.2026, 1.234,5). Si no hay ningún locale definido, las palabras salen en
inglés, y las fechas y los números se escriben en el idioma del navegador.

Para cambiar de idioma en tiempo de ejecución, enlaza el `locale` del provider a
un valor que la aplicación pueda cambiar; `CLanguagePicker`, en el header, es
quien lo elige:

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

Una aplicación que no tiene `CConfigProvider` en su raíz llama una vez a
`setLocale(de)`. Un provider con `target="self"` y su propio `locale` pone otro
idioma en una parte de la página.

## Cambiar algunas palabras

Una prop que corresponde a una palabra (`clearLabel`, `emptyText`) la cambia en
un solo componente. Para toda la aplicación, `extendLocale` cambia algunas
palabras de un locale y conserva las demás:

```ts
import { en, extendLocale } from '@clyso/ui-kit';

export const locale = extendLocale(en, {
  dataTable: { empty: 'No volumes yet' },
});
```

## En un componente del kit

Cada palabra que un componente muestra o que lee el lector de pantalla está en
la sección del componente dentro del locale inglés, `src/i18n/en/` (`select`,
`dataTable`; `common` para las palabras que comparten muchos componentes, cada
una con un único significado). El componente la lee con `useLocale()`; la prop
que corresponde a la palabra se mantiene, con `undefined` por defecto, y tiene
prioridad cuando se pasa:

```ts
const locale = useLocale();
const clear = computed(() => props.clearLabel ?? locale.value.common.clear);
```

Una palabra que lleva un número es una función, `(count: number) => string`,
para que cada idioma la exprese a su manera; `plural(code, count, forms)` elige
la forma según las reglas del idioma. Para escribir una fecha o un número, el
componente usa `useLocaleCode()`: el idioma de la aplicación o, mientras esta no
haya elegido ninguno, el del navegador. Cada clave lleva un comentario que dice
dónde aparece la palabra: es lo que lee quien la traduce.
