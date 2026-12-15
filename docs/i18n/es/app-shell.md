# La estructura de la aplicación

Todas las consolas de CLYSO se construyen igual: un `CConfigProvider` que
envuelve la aplicación, un `CLayout` dentro de él y los slots del layout
ocupados por las barras del kit. Esto se monta una sola vez, en `App.vue`; las
páginas solo rellenan el centro.

```
CConfigProvider          theme and density for everything, modals included
└─ CLayout               the frame: header, menu, page, footer, phone bars
   ├─ #header   CHeader      brand · what the app needs · theme and density
   ├─ #sidebar  CSidebar     the menu, as data
   ├─ default   RouterView   the page (see Building a page)
   ├─ #footer   CFooter      links, copyright, build
   └─ #bottombar CBottomBar  phone only: the two to five most used places
```

## El App.vue completo

```vue
<script setup lang="ts">
  import {
    CBottomBar,
    CConfigProvider,
    CDensityPicker,
    CFooter,
    CHeader,
    CLayout,
    CLogo,
    CSidebar,
    CThemePicker,
    type BottomBarItem,
    type SidebarGroup,
  } from '@clyso/ui-kit';
  import { ref } from 'vue';

  const menu: SidebarGroup[] = [
    {
      key: 'fleet',
      label: 'Fleet',
      children: [
        {
          key: 'overview',
          label: 'Overview',
          icon: 'home',
          to: '/',
          match: 'exact',
        },
        {
          key: 'clusters',
          label: 'Clusters',
          icon: 'clusters',
          to: '/clusters',
          count: 12,
        },
        { key: 'buckets', label: 'Buckets', icon: 'buckets', to: '/buckets' },
      ],
    },
    {
      key: 'account',
      pinned: true,
      children: [
        {
          key: 'settings',
          label: 'Settings',
          icon: 'settings',
          to: '/settings',
        },
      ],
    },
  ];

  const places: BottomBarItem[] = [
    {
      key: 'overview',
      label: 'Overview',
      icon: 'home',
      to: '/',
      match: 'exact',
    },
    { key: 'clusters', label: 'Clusters', icon: 'clusters', to: '/clusters' },
  ];

  // Stored by the app, so the menu stays folded across visits.
  const folded = ref(localStorage.getItem('menu-folded') === '1');

  function rememberFold(value: boolean): void {
    localStorage.setItem('menu-folded', value ? '1' : '0');
  }
</script>

<template>
  <CConfigProvider>
    <CLayout>
      <template #header>
        <CHeader>
          <template #brand>
            <CLogo
              product="Console"
              to="/"
            />
          </template>
          <template #end>
            <CThemePicker />
            <CDensityPicker />
          </template>
        </CHeader>
      </template>

      <template #sidebar>
        <CSidebar
          v-model:collapsed="folded"
          :groups="menu"
          aria-label="Main menu"
          @update:collapsed="rememberFold"
        />
      </template>

      <RouterView />

      <template #footer>
        <CFooter
          :items="[{ label: 'Imprint', href: 'https://clyso.com/imprint' }]"
        />
      </template>

      <template #bottombar>
        <CBottomBar
          :items="places"
          aria-label="Main places"
        />
      </template>
    </CLayout>
  </CConfigProvider>
</template>
```

## Para qué sirve cada parte

- **`CConfigProvider`**: uno solo, que lo envuelve todo. Pone `data-theme` y
  `data-density` en `<html>`, así que los modales, los drawers, los tooltips y
  los toasts, que se renderizan fuera de tu árbol, también reciben el tema. Sin
  props, sigue la elección guardada del visitante o la configuración del
  sistema. Más detalles en [Temas y densidad](theming.md).
- **`CLayout`**: el marco. En una pantalla ancha, el header ocupa toda la parte
  de arriba, el menú va a la izquierda, la página a su lado y el footer al final
  de la página. Por debajo de 768 px cambia solo al layout de teléfono: el
  header queda fijo, el menú pasa a ser un drawer que se abre con el botón ☰ del
  header y el `#bottombar` flota sobre la parte inferior. Las páginas nunca
  tienen que ocuparse de esto, salvo cuando llevan una barra propia fija en la
  parte inferior de la pantalla: consulta [Una barra fija al pie de la
  página](#una-barra-fija-al-pie-de-la-página).
- **`CHeader`**: `#brand` (un `CLogo`), `#start` justo después (un selector de
  ámbito o de clúster) y `#end`, alineado a la derecha (acciones, la cuenta,
  `CThemePicker`, `CDensityPicker`). En un teléfono, lo que no cabe va en
  `#sheet`, que se abre con un botón ⋮; `#end` recibe `mobile` para decidir qué
  se queda a la vista.
- **`CSidebar`**: el menú como datos (`groups`), nunca como marcado. Una fila
  con `to` es un enlace, y la ruta la marca sola como actual; `count` muestra
  cuántos elementos tiene una página; los grupos `pinned` quedan al pie. Un
  grupo con `collapsible` se contrae bajo su encabezado (`v-model:expandedKeys`;
  todos los grupos están abiertos hasta que el usuario cierra alguno) y se abre
  solo cuando una de sus filas pasa a ser la página actual. El menú se contrae a
  una columna estrecha de iconos (`v-model:collapsed`), así que cada fila
  necesita un `icon`. Con `:collapsed-width="0"`, nunca ocupa el espacio de la
  página: la página tiene todo el ancho, y el menú entra deslizándose sobre ella
  desde una pestaña en su borde y se vuelve a cerrar al elegir una opción, con
  un clic fuera o con Esc.
- **`CFooter`**: los enlaces y la fila de metadatos (copyright, versión). Usa
  `centered` en una página sin menú.
- **`CBottomBar`**: solo en teléfono, con entre dos y cinco destinos. Todo lo
  demás está en el drawer del menú.

## Lo que no necesita configuración

- **Toasts**: llama a `useToast()` desde cualquier sitio —una página, un store—
  y la pila aparece arriba a la derecha, bajo el header. No hay ningún
  componente que montar.

  ```ts
  const toast = useToast();
  toast.success('Bucket deleted');
  ```

  La función de renderizado de `description` de un toast, y la de un diálogo de
  `useDialog()`, tienen acceso al router, los componentes globales, los plugins
  y el `app.provide` de la aplicación: si se llaman dentro de un componente,
  `useToast()` y `useDialog()` toman la aplicación de ese componente. Un store
  que puede mostrar el primer toast tiene que pasar el contexto de la
  aplicación: `useToast(app._context)`.

  Para colocar la pila en otro sitio, configúralo una vez en `main.ts`:
  `configureToasts({ placement: 'bottom-right' })`. Admite cualquier otra
  esquina o el centro del borde superior o inferior (`top`, `bottom`); abajo, la
  pila queda por encima del `CBottomBar` del teléfono.

- **Los modales y los drawers** se renderizan donde los escribes (`CModal`,
  `CDrawer` con `v-model:show`) y se colocan solos por encima de la página.
- **Teléfono o no**: dentro del layout, `useLayout()` da `isMobile` y los
  `openSidebar` / `closeSidebar` del menú; `useViewport()` da `isMobile` en
  cualquier sitio.

## Un mensaje para todo el sistema

Un mantenimiento esta noche, una caída del servicio, una licencia a punto de
caducar: un aviso que afecta a todas las páginas es un `CAlert` con `banner`,
una franja de esquinas rectas que cruza toda la ventana. Va en el slot
`#header`, antes del `CHeader`: el layout lo mide junto con el header, así que
el menú de debajo conserva su sitio y los toasts quedan debajo de ambos; además,
el banner se va con el header cuando la página se desplaza. En un teléfono, el
slot del header queda fijo, y el banner con él: hazlo `closable`.

```vue
<template #header>
  <CAlert
    v-if="maintenance"
    banner
    color="warning"
    title="Maintenance tonight from 22:00 to 23:00 CET"
    closable
  >
    Writes to Production pause for about 15 minutes.
  </CAlert>
  <CHeader>…</CHeader>
</template>
```

## Páginas sin menú

Una página independiente, sin menú (la página de inicio de un producto, la
bienvenida del primer uso), es un `CCoverPage`, que se renderiza en su ruta en
lugar del `CLayout` de la aplicación: el header mínimo, el contenido de la
página en su slot por defecto y el footer, sobre unas ondas en movimiento que
reflejan una luz que sigue al puntero. La página de inicio de sesión es
`CSignInPage`, una página de portada con una tarjeta que lleva el formulario en
el centro. Decide qué mostrar según la ruta, no con dos aplicaciones separadas.

## Una barra fija al pie de la página

En un teléfono, el `CBottomBar` flota sobre la parte inferior de la pantalla, y
`CLayout` deja libre `--layout-bottombar-room` debajo de la página (más el área
segura del teléfono) para que el final de la página no quede tapado. Una barra
que la propia página fija abajo, como Save y Discard bajo un formulario largo,
quedaría detrás de la barra inferior: en un teléfono, súbela ese mismo espacio.
`useViewport().isMobile` te dice cuándo; una aplicación sin `#bottombar`
mantiene `bottom: 0`.

```vue
<script setup lang="ts">
  import { CButton, CSpace, useViewport } from '@clyso/ui-kit';

  const { isMobile } = useViewport();
</script>

<template>
  <CSpace
    class="save-bar"
    :class="{ 'save-bar--phone': isMobile }"
    gap="3"
    justify="end"
  >
    <CButton type="reset">Discard</CButton>
    <CButton
      type="submit"
      variant="solid"
      >Save</CButton
    >
  </CSpace>
</template>

<style scoped>
  .save-bar {
    position: sticky;
    bottom: 0;
    padding: var(--space-3) 0;
    background: var(--bg);
    border-top: var(--bw-hair) solid var(--border);
  }

  .save-bar--phone {
    bottom: calc(
      var(--layout-bottombar-room) + env(safe-area-inset-bottom, 0px)
    );
  }
</style>
```

## Reglas

- Un `CConfigProvider` y un `CLayout` por aplicación; nunca un segundo layout
  dentro de una página.
- El menú es el mapa de la aplicación: cada página de primer nivel tiene su
  fila, y las filas son sustantivos (“Clusters”, no “Manage clusters”) con
  mayúscula solo en la primera palabra.
- El header contiene lo que siempre importa (el ámbito, la cuenta, el tema). Las
  acciones propias de una página van en su `CPageHeader`, nunca en la barra
  superior.
- No construyas a mano lo que ya da la estructura: nada de barra superior
  propia, menú lateral, drawer para teléfono, contenedor de toasts ni selector
  de tema.

Siguiente: [Cómo crear una página](pages.md).
