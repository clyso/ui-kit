# La struttura dell’app

Ogni console CLYSO è costruita allo stesso modo: un `CConfigProvider` attorno
all’app, un `CLayout` al suo interno, e gli slot del layout riempiti con le
barre del kit. Costruiscila una sola volta, in `App.vue`; le pagine riempiono
solo la parte centrale.

```
CConfigProvider          tema e densità per tutto, finestre modali comprese
└─ CLayout               la cornice: intestazione, menu, pagina, piè di pagina, barre del telefono
   ├─ #header   CHeader      marchio · quello che serve all'app · tema e densità
   ├─ #sidebar  CSidebar     il menu, come dati
   ├─ default   RouterView   la pagina (vedi Creare una pagina)
   ├─ #footer   CFooter      link, copyright, build
   └─ #bottombar CBottomBar  solo sul telefono: le due-cinque destinazioni più usate
```

## App.vue per intero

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

## A cosa serve ogni parte

- **`CConfigProvider`**: uno solo, attorno a tutto. Mette `data-theme` e
  `data-density` su `<html>`, così anche le finestre modali, i drawer, i
  tooltip e i toast, che vengono mostrati fuori dal tuo albero, ricevono
  il tema. Senza prop segue la scelta salvata del visitatore o il sistema.
  Dettagli: [Temi e densità](theming.md).
- **`CLayout`**: la cornice. Su uno schermo largo: l’intestazione in alto per
  tutta la larghezza, il menu a sinistra, la pagina accanto, il piè di pagina
  in fondo alla pagina. Sotto i 768 px passa da solo al layout per telefono:
  l’intestazione resta fissa, il menu diventa un drawer aperto dal pulsante ☰
  dell’intestazione, e la `#bottombar` fluttua in fondo, sopra la pagina. Le pagine non
  gestiscono mai tutto questo da sole, salvo per una propria barra fissata in
  fondo allo schermo: vedi
  [Una barra fissa in fondo alla pagina](#una-barra-fissa-in-fondo-alla-pagina).
- **`CHeader`**: `#brand` (un `CLogo`), `#start` subito dopo (un selettore di
  ambito o di cluster), `#end` spinto a destra (azioni, account,
  `CThemePicker`, `CDensityPicker`). Sul telefono, ciò che non entra va in
  `#sheet`, aperto da un pulsante ⋮; `#end` riceve `mobile` per decidere cosa
  resta.
- **`CSidebar`**: il menu come dati (`groups`), mai come markup. Una riga con
  `to` è un link e viene indicata come corrente in base alla route, da sola; `count`
  mostra quanti elementi contiene una pagina; i gruppi `pinned` stanno in
  fondo. Un gruppo con `collapsible` si comprime sotto la sua intestazione
  (`v-model:expandedKeys`, ogni gruppo aperto finché chi legge non ne chiude
  uno), e si apre da solo quando una delle sue righe diventa la pagina
  corrente. Si riduce a una colonna di icone (`v-model:collapsed`): ogni riga
  ha bisogno di un'`icon`. Con `:collapsed-width="0"` non toglie mai spazio
  alla pagina: la pagina ha tutta la larghezza, e il menu scorre sopra di essa
  da una linguetta sul suo bordo e si richiude con una scelta, un clic fuori o
  Esc.
- **`CFooter`**: i link e la riga delle informazioni (copyright, versione).
  `centered` per una pagina senza menu.
- **`CBottomBar`**: solo sul telefono, da due a cinque destinazioni. Tutto il
  resto è nel drawer del menu.

## Cose che non richiedono configurazione

- **Toast**: chiama `useToast()` ovunque, in una pagina o in uno store, e la
  pila compare in alto a destra sotto l’intestazione. Non c’è nessun
  componente da montare.

  ```ts
  const toast = useToast();
  toast.success('Bucket deleted');
  ```

  La funzione di rendering della `description` di un toast, e quella di una
  finestra di dialogo di `useDialog()`, ha a disposizione il router, i
  componenti globali, i plugin e `app.provide` dell’app: chiamati in un
  componente, `useToast()` e `useDialog()` prendono la sua app. Uno store che
  può mostrare il primo toast passa il contesto dell’app,
  `useToast(app._context)`.

  Per mettere la pila altrove, impostalo una sola volta in `main.ts`:
  `configureToasts({ placement: 'bottom-right' })`. Accetta un altro angolo o
  il centro del bordo superiore o inferiore (`top`, `bottom`); in basso la
  pila sta sopra la `CBottomBar` del telefono.

- **Finestre modali e drawer** si scrivono dove servono
  (`CModal`, `CDrawer` con `v-model:show`); si portano da soli sopra la
  pagina.
- **Telefono o no**: `useLayout()` dentro il layout fornisce `isMobile` e
  `openSidebar` / `closeSidebar` del menu; `useViewport()` fornisce
  `isMobile` ovunque.

## Un messaggio su tutto il sistema

Una manutenzione stasera, un disservizio, una licenza in scadenza: una notizia
che riguarda ogni pagina è un `CAlert` con `banner`, una striscia squadrata su
tutta la larghezza della finestra. Va nello slot `#header`, prima del
`CHeader`: il layout la misura insieme all’intestazione, così il menu sotto
mantiene il suo posto e i toast stanno sotto entrambi, e se ne va con
l’intestazione quando la pagina scorre. Sul telefono lo slot dell’intestazione
resta fisso, e il banner con esso: rendilo `closable`.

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

## Pagine senza il menu

Una pagina a sé, senza menu (la pagina iniziale di un prodotto, il benvenuto
al primo avvio), è una `CCoverPage`, mostrata al posto del `CLayout`
dell’app sulla sua route: l’intestazione minima, il contenuto della pagina nel
suo slot predefinito, il piè di pagina, sopra onde in movimento che catturano
una luce che segue il puntatore. La pagina di accesso è `CSignInPage`, una
pagina di copertina con al centro una card che contiene il modulo. Scegli in base
alla route, non con due app separate.

## Una barra fissa in fondo alla pagina

Sul telefono la `CBottomBar` fluttua sopra il fondo dello schermo, e `CLayout`
lascia libero `--layout-bottombar-room` sotto la pagina (più l’area sicura del
telefono), così la fine della pagina non resta nascosta dietro di essa. Una
barra che la pagina fissa da sola in fondo, Salva e Scarta sotto un modulo
lungo, finirebbe dietro la barra inferiore: sul telefono, alzala dello stesso
spazio. `useViewport().isMobile` dice quando; un’app senza `#bottombar`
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

## Regole

- Un `CConfigProvider` e un `CLayout` per app; mai un secondo layout dentro
  una pagina.
- Il menu è la mappa dell’app: ogni pagina di primo livello ha una riga, le
  righe sono sostantivi (“Cluster”, non “Gestisci cluster”), con la maiuscola
  solo all’inizio.
- L’intestazione contiene ciò che conta sempre (ambito, account, tema). Le
  azioni proprie di una pagina vanno nel suo `CPageHeader`, mai nella barra in
  alto.
- Non costruire a mano quello che la struttura fornisce già: niente barra in
  alto propria, menu laterale, drawer per telefono, contenitore dei toast o
  selettore del tema.

Avanti: [Creare una pagina](pages.md).
