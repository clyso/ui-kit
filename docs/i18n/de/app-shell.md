# Die App-Shell

Jede CLYSO-Konsole ist gleich aufgebaut: ein `CConfigProvider` um die App, ein
`CLayout` darin, und die Slots des Layouts mit den Leisten des Kits gefüllt.
Bauen Sie das einmal, in `App.vue`; die Seiten füllen nur die Mitte.

```
CConfigProvider          Design und Dichte für alles, Modals eingeschlossen
└─ CLayout               der Rahmen: Kopfzeile, Menü, Seite, Fußzeile, Smartphone-Leisten
   ├─ #header   CHeader      Marke · was die App braucht · Design und Dichte
   ├─ #sidebar  CSidebar     das Menü, als Daten
   ├─ default   RouterView   die Seite (siehe Eine Seite aufbauen)
   ├─ #footer   CFooter      Links, Copyright, Build
   └─ #bottombar CBottomBar  nur auf dem Smartphone: die zwei bis fünf meistgenutzten Bereiche
```

## Die ganze App.vue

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

## Wofür jeder Teil da ist

- **`CConfigProvider`** – einer, um alles. Er setzt `data-theme` und
  `data-density` auf `<html>`, sodass auch Modals, Drawer, Tooltips und
  Toasts, die außerhalb Ihres Baums gerendert werden, das Design erhalten.
  Ohne Props folgt er der gespeicherten Wahl des Besuchers oder dem System.
  Details: [Designs und Dichte](theming.md).
- **`CLayout`** – der Rahmen. Auf einem breiten Bildschirm: die Kopfzeile oben
  über die ganze Breite, das Menü links, die Seite daneben, die Fußzeile am
  Ende der Seite. Unter 768 px wechselt er von selbst zum Smartphone-Layout:
  Die Kopfzeile bleibt haften, das Menü wird zu einem Drawer, der über die
  ☰-Schaltfläche der Kopfzeile geöffnet wird, und die `#bottombar` schwebt über dem
  unteren Rand. Seiten kümmern sich nie selbst darum, außer um eine eigene
  Leiste, die am unteren Bildschirmrand haftet: siehe
  [Eine haftende Leiste am Fuß einer Seite](#eine-haftende-leiste-am-fuß-einer-seite).
- **`CHeader`** – `#brand` (ein `CLogo`), `#start` danach (ein Umschalter für
  Bereich oder Cluster), `#end` rechtsbündig (Aktionen, Konto,
  `CThemePicker`, `CDensityPicker`). Auf dem Smartphone kommt, was nicht
  passt, in `#sheet`, geöffnet über eine ⋮-Schaltfläche; `#end` erhält `mobile`,
  um zu entscheiden, was bleibt.
- **`CSidebar`** – das Menü als Daten (`groups`), nie als Markup. Eine Zeile
  mit `to` ist ein Link und wird von selbst anhand der Route als aktuell
  markiert; `count` zeigt, wie viele Elemente eine Seite enthält; Gruppen mit
  `pinned` stehen am Fuß. Eine Gruppe mit `collapsible` klappt unter ihrer
  Überschrift ein (`v-model:expandedKeys`, jede Gruppe offen, bis der Leser
  eine schließt) und öffnet sich selbst, wenn eine ihrer Zeilen zur aktuellen
  Seite wird. Das Menü klappt zu einer Leiste aus Icons ein
  (`v-model:collapsed`): Jede Zeile braucht ein `icon`. Mit
  `:collapsed-width="0"` nimmt es der Seite nie Platz weg: Die Seite hat die
  volle Breite, und das Menü gleitet von einer Lasche an seinem Rand über sie
  und schließt sich wieder bei einer Auswahl, einem Klick daneben oder Esc.
- **`CFooter`** – Links und die Meta-Zeile (Copyright, Version). `centered`
  für eine Seite ohne Menü.
- **`CBottomBar`** – nur auf dem Smartphone, zwei bis fünf Bereiche. Alles
  andere ist im Menü-Drawer.

## Was keine Einrichtung braucht

- **Toasts**: Rufen Sie `useToast()` an beliebiger Stelle auf – in einer
  Seite, in einem Store –, und der Stapel erscheint oben rechts unter der
  Kopfzeile. Es gibt keine Komponente einzuhängen.

  ```ts
  const toast = useToast();
  toast.success('Bucket deleted');
  ```

  Die Render-Funktion der `description` eines Toasts, und die eines
  `useDialog()`-Dialogs, hat den Router, die globalen Komponenten, die Plugins
  und `app.provide` der App: In einer Komponente aufgerufen, übernehmen
  `useToast()` und `useDialog()` deren App. Ein Store, der vielleicht den
  ersten Toast zeigt, übergibt den Kontext der App,
  `useToast(app._context)`.

  Um den Stapel woanders zu platzieren, legen Sie das einmal in `main.ts`
  fest: `configureToasts({ placement: 'bottom-right' })`. Es nimmt eine
  andere Ecke oder die Mitte des oberen oder unteren Rands (`top`, `bottom`);
  unten steht der Stapel über der `CBottomBar` des Smartphones.

- **Modals und Drawer** werden dort gerendert, wo sie geschrieben stehen
  (`CModal`, `CDrawer` mit `v-model:show`); sie heben sich selbst über die
  Seite.
- **Smartphone oder nicht**: `useLayout()` innerhalb des Layouts liefert
  `isMobile` sowie `openSidebar` / `closeSidebar` des Menüs; `useViewport()`
  liefert `isMobile` überall.

## Eine Meldung zum ganzen System

Wartung heute Nacht, ein Ausfall, eine bald ablaufende Lizenz: Eine Nachricht,
die jede Seite betrifft, ist ein `CAlert` mit `banner`, ein eckiger Streifen
über das ganze Fenster. Er gehört in den Slot `#header`, vor den `CHeader`:
Das Layout misst ihn zusammen mit der Kopfzeile, sodass das Menü darunter
seinen Platz behält und die Toasts unter beiden stehen, und er verschwindet
mit der Kopfzeile, wenn die Seite scrollt. Auf dem Smartphone haftet der
Kopfzeilen-Slot, und das Banner mit ihm: Machen Sie es `closable`.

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

## Seiten ohne Menü

Eine eigenständige Seite ohne Menü (die Startseite eines Produkts, ein
Willkommen beim ersten Start) ist eine `CCoverPage`, die auf ihrer Route
anstelle des `CLayout` der App gerendert wird: die minimale Kopfzeile, der
Inhalt der Seite in ihrem Default-Slot, die Fußzeile, über bewegten Wellen,
die ein dem Mauszeiger folgendes Licht einfangen. Die Anmeldeseite ist
`CSignInPage`, eine Cover-Seite mit einer Karte in der Mitte, die das Formular
enthält. Unterscheiden Sie anhand der Route, nicht mit zwei getrennten Apps.

## Eine haftende Leiste am Fuß einer Seite

Auf dem Smartphone schwebt die `CBottomBar` über dem unteren Bildschirmrand,
und `CLayout` hält unter der Seite `--layout-bottombar-room` frei (plus den
sicheren Bereich des Smartphones), damit das Ende der Seite nicht dahinter
verborgen ist. Eine Leiste, die die Seite selbst am unteren Rand haften lässt,
etwa Save und Discard unter einem langen Formular, läge hinter der unteren
Leiste: Heben Sie sie auf dem Smartphone um denselben Platz an.
`useViewport().isMobile` sagt, wann; eine App ohne `#bottombar` behält
`bottom: 0`.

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

## Regeln

- Ein `CConfigProvider` und ein `CLayout` pro App; nie ein zweites Layout in
  einer Seite.
- Das Menü ist die Landkarte der App: Jede Seite der obersten Ebene hat eine
  Zeile, Zeilen sind Substantive („Cluster“, nicht „Cluster verwalten“), in
  Satzschreibung.
- Die Kopfzeile enthält, was immer relevant ist (Bereich, Konto, Design). Die
  eigenen Aktionen einer Seite gehören in ihren `CPageHeader`, nie in die
  obere Leiste.
- Bauen Sie nicht von Hand, was die Shell bereitstellt: keine eigene obere
  Leiste, kein Seitenmenü, kein Smartphone-Drawer, kein Toast-Container und
  kein Design-Umschalter.

Weiter: [Eine Seite aufbauen](pages.md).
