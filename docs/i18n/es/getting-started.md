# Primeros pasos

`@clyso/ui-kit` es la biblioteca de componentes Vue 3 del sistema de diseño de
CLYSO. Solo tiene una dependencia peer, Vue 3.5.3 o posterior, y no se apoya en
ningún framework de UI.

## Instalación

```bash
yarn add -E @clyso/ui-kit@alpha
```

Mientras el kit esté en alfa, instálalo desde el tag `alpha` y fija la versión
exacta (`-E`; con npm, `npm install -E @clyso/ui-kit@alpha`). Si no la fijas, te
llegará sin pedirla la siguiente alfa, que puede cambiar el nombre de alguna
prop.

## Configuración

Importa la hoja de estilos una sola vez, en el punto de entrada de la
aplicación. Incluye las fuentes de texto (la de los títulos la pone tu
aplicación; consulta [Temas y densidad](theming.md#la-fuente-de-los-títulos)),
la paleta de los tres temas, la escala de densidad y los tokens de cada
componente.

```ts
// main.ts
import { createApp } from 'vue';
import '@clyso/ui-kit/styles.css';
import App from './App.vue';

createApp(App).mount('#app');
```

Envuelve la aplicación en `CConfigProvider`. Este pone `data-theme` y
`data-density` en `<html>`, y así todos los componentes toman el tema, incluso
los que se renderizan fuera de tu árbol de componentes, como los modales y los
tooltips.

```vue
<script setup lang="ts">
  import { CConfigProvider } from '@clyso/ui-kit';
</script>

<template>
  <CConfigProvider>
    <RouterView />
  </CConfigProvider>
</template>
```

Sin props, recupera la elección que el visitante dejó guardada o, si no la hay,
sigue la configuración del sistema: si pide más contraste, `hc`; si está en modo
oscuro, `dark`; si no, `light`.

## Usar un componente

Cada componente es una exportación con nombre. Importa solo lo que use cada
archivo:

```vue
<script setup lang="ts">
  import { CButton } from '@clyso/ui-kit';
</script>

<template>
  <CButton
    variant="solid"
    icon="add"
    @click="addCluster"
  >
    Add cluster
  </CButton>
</template>
```

Los botones que navegan reciben `to` (usa el `RouterLink` de vue-router, así que
el router tiene que estar instalado) o `href`.

## Comprobación de tipos en las plantillas

Si usas `vue-tsc`, activa `strictTemplates` en el `tsconfig.app.json` de la
aplicación: así, una prop mal escrita (`nowrap` en vez de `wrap`) da un error en
lugar de quedar como un atributo que no hace nada sin avisar.

```json
{
  "vueCompilerOptions": {
    "strictTemplates": true,
    "dataAttributes": ["data-*"]
  }
}
```

Un componente también acepta los atributos nativos y los listeners del elemento
al que llegan: `id`, `aria-label`, `autocomplete` en un `CInput`, `@focus`. La
sección del componente en `COMPONENTS.md` indica cuál es ese elemento.
`dataAttributes` deja pasar `data-*`, tanto en los componentes del kit como en
los elementos HTML normales.

## Renderizado en el servidor

El kit se puede renderizar en el servidor (Nuxt, Vite SSR). Cada componente
importa su propio CSS, que Node no carga, así que la compilación del servidor
tiene que incluir el kit en lugar de dejárselo a Node, igual que con Vuetify:

```ts
// vite.config.ts
export default defineConfig({ ssr: { noExternal: ['@clyso/ui-kit'] } });

// nuxt.config.ts
export default defineNuxtConfig({ build: { transpile: ['@clyso/ui-kit'] } });
```

Lo que solo puede hacerse en un navegador espera a que la página llegue a él: el
terminal carga xterm y su hoja de estilos una vez montado.

## Dónde consultar

- **El playground** (`yarn dev` en este repositorio) muestra cada componente en
  todos sus estados, con el código de cada ejemplo. El tema y la densidad se
  cambian desde su header.
- **`COMPONENTS.md`** recoge todos los componentes con sus props, eventos y
  slots, y todos los nombres de iconos; `docs/components/` tiene lo mismo, en un
  archivo por componente. Ambos se generan a partir del código fuente, así que
  nunca se quedan desactualizados. Dirige al asistente de tu editor a
  `llms.txt`: contiene las reglas y la lista de componentes, y a partir de ella
  el asistente abre solo los archivos de los componentes que usa.
- **Las demás guías**: [La estructura de la aplicación](app-shell.md) (el marco
  sobre el que se construye cada consola), [Cómo crear una página](pages.md)
  (recetas para páginas de lista, de detalle, de formulario y dashboards),
  [Temas y densidad](theming.md) e [Iconos](icons.md).

## Dos aplicaciones Vue en una página

Los ids salen de `useId()` de Vue, que lleva un contador por aplicación. Dos
aplicaciones montadas en la misma página generan los mismos ids, y un
`<label for>` puede acabar apuntando al campo equivocado. Si montas más de una
aplicación (por ejemplo, al insertar un widget en la página de otra persona), da
a cada una un prefijo distinto:

```ts
app.config.idPrefix = 'chorus';
```
