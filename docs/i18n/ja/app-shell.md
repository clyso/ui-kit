# アプリシェル

CLYSOのコンソールは、すべて同じ構成で作ります。アプリ全体を1つの`CConfigProvider`で囲み、その中に`CLayout`を1つ置いて、レイアウトのスロットをキットのバーで埋めます。この構成は`App.vue`で一度だけ作り、各ページは中央の部分だけを埋めます。

```
CConfigProvider          theme and density for everything, modals included
└─ CLayout               the frame: header, menu, page, footer, phone bars
   ├─ #header   CHeader      brand · what the app needs · theme and density
   ├─ #sidebar  CSidebar     the menu, as data
   ├─ default   RouterView   the page (see Building a page)
   ├─ #footer   CFooter      links, copyright, build
   └─ #bottombar CBottomBar  phone only: the two to five most used places
```

## App.vueの全体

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

## 各部分の役割

- **`CConfigProvider`**：全体を囲むように1つだけ置きます。`<html>`に`data-theme`と`data-density`を設定するので、アプリのツリーの外に描画されるモーダル、ドロワー、ツールチップ、トーストにもテーマが適用されます。プロパティを指定しない場合は、ユーザーが保存した選択か、システムの設定に従います。詳しくは[テーマと表示密度](theming.md)を参照してください。
- **`CLayout`**：アプリの枠組みです。広い画面では、上部の横いっぱいにヘッダー、左にメニュー、その横にページ、ページの下部にフッターが配置されます。768px未満では自動的にスマートフォン用のレイアウトに切り替わり、ヘッダーは上部に固定され、メニューはヘッダーの☰ボタンで開くドロワーになり、`#bottombar`が画面下部に浮かんで表示されます。ページ側でこれに対応する必要はありません。例外は、ページ独自のバーを画面下部に固定する場合です。[ページ下部に固定するバー](#ページ下部に固定するバー)を参照してください。
- **`CHeader`**：`#brand`（`CLogo`）、その後ろの`#start`（スコープやクラスターの切り替え）、右端に寄せた`#end`（操作、アカウント、`CThemePicker`、`CDensityPicker`）で構成します。スマートフォンでは、収まらないものを`#sheet`に入れると、⋮ボタンで開けるようになります。`#end`には`mobile`が渡されるので、それを見て残すものを決めます。
- **`CSidebar`**：メニューはマークアップではなく、必ずデータ（`groups`）として渡します。`to`を持つ行はリンクになり、ルートに応じて自動的に現在のページとして示されます。`count`を指定するとそのページにある項目の数が表示され、`pinned`のグループは下部に配置されます。`collapsible`を付けたグループは見出しの下に折りたためます（`v-model:expandedKeys`。ユーザーが閉じるまで、すべてのグループが開いています）。グループ内のいずれかの行が現在のページになると、そのグループは自動的に開きます。メニューはアイコンだけの細い列に折りたためる（`v-model:collapsed`）ため、すべての行に`icon`が必要です。`:collapsed-width="0"`を指定すると、メニューはページの領域を使わなくなり、ページが全幅を使えます。メニューは端にあるタブからページの上にスライドして重なり、行を選んだとき、外側をクリックしたとき、またはEscキーを押したときに再び閉じます。
- **`CFooter`**：リンクと、メタ情報の行（著作権表示、バージョン）を表示します。メニューのないページでは`centered`を指定します。
- **`CBottomBar`**：スマートフォン専用で、2～5か所の移動先を置きます。それ以外の移動先はすべてメニューのドロワーに入れます。

## 設定が不要なもの

- **トースト**：ページやストアなど、どこからでも`useToast()`を呼び出すだけで、ヘッダーの下の右上にトーストが積み重なって表示されます。マウントするコンポーネントはありません。

  ```ts
  const toast = useToast();
  toast.success('Bucket deleted');
  ```

  トーストの`description`に渡すレンダー関数と、`useDialog()`で開くダイアログのレンダー関数からは、アプリのルーター、グローバルコンポーネント、プラグイン、`app.provide`の値を利用できます。コンポーネント内で呼び出した`useToast()`と`useDialog()`は、そのコンポーネントのアプリを使います。最初のトーストを表示する可能性があるストアでは、`useToast(app._context)`のようにアプリのコンテキストを渡します。

  トーストの表示位置を変えるには、`main.ts`で一度だけ`configureToasts({ placement: 'bottom-right' })`のように設定します。ほかの角や、上端・下端の中央（`top`、`bottom`）も指定できます。下部に表示する場合、トーストはスマートフォンの`CBottomBar`より上に表示されます。

- **モーダルとドロワー**は、書いた場所で描画されます（`v-model:show`を指定した`CModal`、`CDrawer`）。表示されると、自動的にページより手前に重なります。
- **スマートフォンかどうか**：レイアウト内で`useLayout()`を使うと、`isMobile`と、メニューを開閉する`openSidebar`／`closeSidebar`を取得できます。`useViewport()`なら、どこでも`isMobile`を取得できます。

## システム全体に関するお知らせ

今夜のメンテナンス、障害、まもなく期限が切れるライセンスなど、すべてのページに関わるお知らせには、`banner`を指定した`CAlert`を使います。ウィンドウの幅いっぱいに表示される、角の丸みのない帯です。この帯は`#header`スロットの`CHeader`の前に置きます。レイアウトはヘッダーと合わせて帯の高さを測るので、その下のメニューは位置がずれず、トーストは両方の下に表示されます。ページをスクロールすると、帯はヘッダーと一緒に画面の外へ出ていきます。スマートフォンではヘッダースロットが固定され、帯も一緒に固定されるので、`closable`を指定してください。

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

## メニューのないページ

メニューのない独立したページ（製品のスタートページ、初回起動時のウェルカム画面など）には`CCoverPage`を使い、そのルートではアプリの`CLayout`の代わりにこれを描画します。最小限のヘッダー、デフォルトスロットに入れたページの内容、フッターが、ポインターを追う光を受けて動く波の上に表示されます。サインインページには`CSignInPage`を使います。これは、中央にフォームを入れたカードを置いたカバーページです。アプリを2つに分けるのではなく、ルートで切り替えてください。

## ページ下部に固定するバー

スマートフォンでは`CBottomBar`が画面下部に浮かんで表示され、`CLayout`はページの下に`--layout-bottombar-room`の余白（とスマートフォンのセーフエリア）を確保します。そのため、ページの末尾がボトムバーに隠れることはありません。一方、ページが自分で下部に固定するバー（長いフォームの下に置く「Save」と「Discard」など）は、ボトムバーの裏に隠れてしまいます。スマートフォンでは、同じ余白の分だけバーを持ち上げてください。スマートフォンかどうかは`useViewport().isMobile`でわかります。`#bottombar`のないアプリでは`bottom: 0`のままにします。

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

## ルール

- `CConfigProvider`と`CLayout`は、アプリごとに1つずつ置きます。ページの中に2つ目のレイアウトを置かないでください。
- メニューはアプリの地図です。最上位のページには、すべてメニューの行を用意します。行の名前は名詞にし（「Manage clusters」ではなく「Clusters」）、大文字にするのは先頭の単語だけにします（sentence case）。
- ヘッダーには、常に関係するもの（スコープ、アカウント、テーマ）を置きます。ページ固有の操作はそのページの`CPageHeader`に置き、上部のバーには置かないでください。
- シェルが用意しているものを自作しないでください。独自の上部バー、サイドメニュー、スマートフォン用のドロワー、トーストのコンテナー、テーマの切り替えは作りません。

次は[ページの作り方](pages.md)をお読みください。
