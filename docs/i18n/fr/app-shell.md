# Le cadre de l’application

Chaque console CLYSO est construite de la même façon : un `CConfigProvider`
autour de l’application, un `CLayout` à l’intérieur, et les slots du layout
remplis avec les barres du kit. Construisez-le une seule fois, dans `App.vue` ;
les pages ne remplissent que le centre.

```
CConfigProvider          theme and density for everything, modals included
└─ CLayout               the frame: header, menu, page, footer, phone bars
   ├─ #header   CHeader      brand · what the app needs · theme and density
   ├─ #sidebar  CSidebar     the menu, as data
   ├─ default   RouterView   the page (see Building a page)
   ├─ #footer   CFooter      links, copyright, build
   └─ #bottombar CBottomBar  phone only: the two to five most used places
```

## Le fichier App.vue complet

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

## À quoi sert chaque partie

- **`CConfigProvider`** — un seul, autour de tout. Il pose `data-theme` et
  `data-density` sur `<html>` : les modales, les tiroirs, les info-bulles et les
  toasts, qui sont rendus hors de votre arbre de composants, reçoivent donc eux aussi le
  thème. Sans props, il suit le choix enregistré du visiteur ou le système.
  Détails : [Thèmes et densité](theming.md).
- **`CLayout`** — le cadre. Sur un écran large : l’en-tête en haut, sur toute la
  largeur, le menu à gauche, la page à côté, le pied de page au bas de la page.
  Sous 768 px, il passe de lui-même à la disposition pour téléphone : l’en-tête
  reste fixe, le menu devient un tiroir ouvert par le bouton ☰ de l’en-tête, et
  la `#bottombar` flotte en bas de l’écran. Les pages n’ont jamais à gérer cela
  elles-mêmes, sauf pour une barre à elles fixée au bas de l’écran : voir [Une
  barre fixe en bas de page](#une-barre-fixe-en-bas-de-page).
- **`CHeader`** — `#brand` (un `CLogo`), `#start` juste après (un sélecteur de
  périmètre ou de cluster), `#end` poussé à droite (actions, compte,
  `CThemePicker`, `CDensityPicker`). Sur téléphone, ce qui ne tient pas va dans
  `#sheet`, ouvert par un bouton ⋮ ; `#end` reçoit `mobile` pour décider de ce
  qui reste.
- **`CSidebar`** — le menu sous forme de données (`groups`), jamais de balisage.
  Une ligne avec `to` est un lien, marqué d’office comme page courante selon la
  route ; `count` indique combien d’éléments une page contient ; les groupes
  `pinned` se placent en bas. Un groupe `collapsible` se replie sous son
  intitulé (`v-model:expandedKeys`, chaque groupe étant ouvert jusqu’à ce que
  l’utilisateur en ferme un), et s’ouvre de lui-même quand l’une de ses lignes devient
  la page courante. Le menu se replie en une colonne d’icônes
  (`v-model:collapsed`) : chaque ligne a donc besoin d’une `icon`. Avec
  `:collapsed-width="0"`, il ne prend jamais la place de la page : la page
  occupe toute la largeur, et le menu glisse par-dessus depuis un onglet sur
  son bord, puis se referme après un choix, un clic à l’extérieur ou Esc.
- **`CFooter`** — les liens et la ligne d’informations (copyright, version).
  `centered` pour une page sans menu.
- **`CBottomBar`** — sur téléphone uniquement, de deux à cinq emplacements. Tout
  le reste se trouve dans le tiroir du menu.

## Ce qui ne demande aucune configuration

- **Les toasts** : appelez `useToast()` n’importe où — dans une page, dans un
  store — et la pile apparaît en haut à droite, sous l’en-tête. Il n’y a aucun
  composant à monter.

  ```ts
  const toast = useToast();
  toast.success('Bucket deleted');
  ```

  La fonction de rendu `description` d’un toast, comme celle d’une boîte de
  dialogue `useDialog()`, dispose du routeur, des composants globaux, des
  plugins et des `app.provide` de l’application : appelés dans un composant,
  `useToast()` et `useDialog()` prennent son application. Un store susceptible
  d’afficher le premier toast passe le contexte de l’application,
  `useToast(app._context)`.

  Pour placer la pile ailleurs, définissez-la une fois dans `main.ts` :
  `configureToasts({ placement: 'bottom-right' })`. Elle accepte un autre coin,
  ou le milieu du bord supérieur ou inférieur (`top`, `bottom`) ; en bas, la
  pile se place au-dessus de la `CBottomBar` du téléphone.

- **Les modales et les tiroirs** sont rendus là où ils sont écrits (`CModal`,
  `CDrawer` avec `v-model:show`) ; ils se placent d’eux-mêmes au-dessus de la
  page.
- **Téléphone ou non** : `useLayout()`, à l’intérieur du layout, fournit
  `isMobile` ainsi que `openSidebar` / `closeSidebar` pour le menu ;
  `useViewport()` fournit `isMobile` partout.

## Un message qui concerne tout le système

Une maintenance ce soir, une panne, une licence sur le point d’expirer : une
information qui concerne toutes les pages est une `CAlert` avec `banner`, une
bande aux angles droits sur toute la largeur de la fenêtre. Elle va dans le slot
`#header`, avant le `CHeader` : le layout la mesure avec l’en-tête, si bien que
le menu en dessous garde sa place et que les toasts se placent sous les deux, et
elle s’en va avec l’en-tête quand la page défile. Sur téléphone, le slot de
l’en-tête reste fixe, et la bannière avec lui : rendez-la `closable`.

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

## Pages sans menu

Une page à part, sans menu (la page d’accueil d’un produit, un écran de
bienvenue au premier lancement), est une `CCoverPage`, rendue à la place du
`CLayout` de l’application sur sa route : l’en-tête minimal, le contenu de la
page dans son slot par défaut, le pied de page, sur des vagues en mouvement qui
captent une lumière suivant le pointeur. La page de connexion est `CSignInPage`,
une page de couverture dont le centre accueille une carte contenant le
formulaire. Basculez selon la route, et non entre deux applications distinctes.

## Une barre fixe en bas de page

Sur téléphone, la `CBottomBar` flotte au bas de l’écran, et `CLayout` garde
`--layout-bottombar-room` libre sous la page (plus la zone de sécurité du
téléphone), pour que la fin de la page ne soit pas cachée derrière elle. Une
barre que la page fixe elle-même en bas, comme les boutons Enregistrer et Abandonner sous
un long formulaire, se retrouverait derrière la barre du bas : sur téléphone,
remontez-la d’autant. `useViewport().isMobile` indique quand le faire ; une
application sans `#bottombar` garde `bottom: 0`.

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

## Règles

- Un seul `CConfigProvider` et un seul `CLayout` par application ; jamais un
  second layout dans une page.
- Le menu est la carte de l’application : chaque page de premier niveau a une
  ligne, les lignes sont des noms (« Clusters », pas « Gérer les clusters »),
  avec une majuscule au premier mot seulement.
- L’en-tête contient ce qui est toujours pertinent (périmètre, compte, thème).
  Les actions propres à une page vont dans son `CPageHeader`, jamais dans la
  barre du haut.
- Ne construisez pas à la main ce que le cadre fournit : pas de barre du haut,
  de menu latéral, de tiroir pour téléphone, de conteneur de toasts ni de
  sélecteur de thème maison.

Suite : [Construire une page](pages.md).
