# Каркас приложения

Каждая консоль CLYSO устроена одинаково: один `CConfigProvider` вокруг
приложения, внутри него один `CLayout`, а слоты лейаута заполнены панелями
из библиотеки. Соберите это один раз в `App.vue` — страницы заполняют только
середину.

```
CConfigProvider          тема и плотность для всего, включая модальные окна
└─ CLayout               рамка: хедер, меню, страница, футер, панели на телефоне
   ├─ #header   CHeader      бренд · то, что нужно приложению · тема и плотность
   ├─ #sidebar  CSidebar     меню в виде данных
   ├─ default   RouterView   страница (см. «Сборка страницы»)
   ├─ #footer   CFooter      ссылки, копирайт, сборка
   └─ #bottombar CBottomBar  только на телефоне: от двух до пяти самых нужных разделов
```

## App.vue целиком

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

## Зачем нужна каждая часть

- **`CConfigProvider`** — один, вокруг всего приложения. Он ставит
  `data-theme` и `data-density` на `<html>`, поэтому модальные окна, дроверы,
  тултипы и тосты, которые отрисовываются вне вашего дерева компонентов, тоже
  получают тему. Без пропсов он следует выбору, который посетитель сохранил
  раньше, или настройке системы. Подробнее — в руководстве
  [Темы и плотность](theming.md).
- **`CLayout`** — рамка приложения. На широком экране хедер тянется во всю
  ширину сверху, меню стоит слева, страница — рядом с ним, а футер — внизу
  страницы. При ширине меньше 768 px лейаут сам переключается на телефонную
  раскладку: хедер закрепляется, меню превращается в дровер, который
  открывается кнопкой ☰ в хедере, а `#bottombar` плавает поверх нижнего края
  экрана. Страницам ничего не нужно делать для этого самим — кроме случая,
  когда у страницы есть своя панель, закреплённая внизу экрана: см.
  [Закреплённая панель внизу страницы](#закреплённая-панель-внизу-страницы).
- **`CHeader`** — в `#brand` стоит логотип (`CLogo`), за ним `#start`
  (переключатель области или кластера), а `#end` прижат вправо (действия,
  аккаунт, `CThemePicker`, `CDensityPicker`). На телефоне то, что не
  помещается, уходит в `#sheet`, который открывается кнопкой ⋮; слот `#end`
  получает `mobile`, чтобы решить, что в нём останется.
- **`CSidebar`** — меню задаётся данными (`groups`), а не разметкой. Строка
  с `to` становится ссылкой, и маршрут сам отмечает её как текущую; `count`
  показывает, сколько элементов на странице; группы с `pinned` стоят внизу.
  Группа с `collapsible` сворачивается под своим заголовком
  (`v-model:expandedKeys`; все группы раскрыты, пока пользователь не свернёт
  какую-нибудь из них) и сама раскрывается, когда одна из её строк становится
  текущей страницей. Меню сворачивается в узкую полосу иконок
  (`v-model:collapsed`), поэтому у каждой строки должна быть `icon`. С
  `:collapsed-width="0"` оно никогда не занимает места страницы: страница
  всегда на всю ширину, а меню выезжает поверх неё по вкладке у своего края и
  закрывается при выборе строки, клике мимо или Esc.
- **`CFooter`** — ссылки и строка служебных сведений (копирайт, версия).
  `centered` — для страницы без меню.
- **`CBottomBar`** — только на телефоне, от двух до пяти разделов. Всё
  остальное находится в дровере с меню.

## Что работает без настройки

- **Тосты**: вызовите `useToast()` где угодно — на странице, в сторе, — и
  стопка появится справа вверху под хедером. Монтировать для этого компонент
  не нужно.

  ```ts
  const toast = useToast();
  toast.success('Bucket deleted');
  ```

  В функциях отрисовки `description` у тоста и у диалога из `useDialog()`
  доступны роутер приложения, глобальные компоненты, плагины и
  `app.provide`: при вызове внутри компонента `useToast()` и `useDialog()`
  берут приложение этого компонента. Если первый тост может показать стор,
  передайте в нём контекст приложения: `useToast(app._context)`.

  Чтобы показывать стопку в другом месте, задайте это один раз в `main.ts`:
  `configureToasts({ placement: 'bottom-right' })`. Можно выбрать другой угол
  или середину верхнего либо нижнего края (`top`, `bottom`); внизу стопка
  стоит над `CBottomBar` на телефоне.

- **Модальные окна и дроверы** (`CModal`, `CDrawer` с `v-model:show`)
  отрисовываются там, где они написаны в шаблоне, и сами поднимаются над
  страницей.
- **Телефон или нет**: внутри лейаута `useLayout()` даёт `isMobile` и
  функции меню `openSidebar` / `closeSidebar`, а `useViewport()` даёт
  `isMobile` где угодно.

## Общесистемное сообщение

Плановые работы сегодня вечером, сбой, скорое окончание лицензии — новость,
которая касается каждой страницы, показывается через `CAlert` с
`banner`: это полоса без скруглённых углов во всю ширину окна. Поставьте его
в слот `#header` перед `CHeader`. Лейаут измеряет баннер вместе с хедером,
поэтому меню под ними остаётся на своём месте, тосты встают под обоими, а при
прокрутке страницы баннер уходит вверх вместе с хедером. На телефоне слот
хедера закрепляется, а вместе с ним и баннер, поэтому сделайте его
`closable`.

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

## Страницы без меню

Отдельная страница без меню (стартовая страница продукта, приветствие при
первом запуске) — это `CCoverPage`. На своём маршруте она отрисовывается
вместо `CLayout` приложения: минимальный хедер, содержимое страницы в слоте
по умолчанию и футер поверх движущихся волн, на которых играет свет, следуя
за указателем. Страница входа — `CSignInPage`: та же обложка, посередине
которой стоит карточка с формой. Переключайтесь между ними по маршруту, а не
заводите два отдельных приложения.

## Закреплённая панель внизу страницы

На телефоне `CBottomBar` плавает поверх нижнего края экрана, а `CLayout`
оставляет под страницей свободное место `--layout-bottombar-room` (плюс
безопасную зону телефона), чтобы конец страницы не прятался за панелью.
Панель, которую страница сама закрепляет внизу, — например, кнопки Save и
Discard под длинной формой, — оказалась бы за нижней панелью, поэтому на
телефоне поднимите её на то же расстояние. Когда это нужно, подскажет
`useViewport().isMobile`; в приложении без `#bottombar` оставьте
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

## Правила

- Один `CConfigProvider` и один `CLayout` на приложение; второго лейаута
  внутри страницы быть не должно.
- Меню — карта приложения: у каждой страницы верхнего уровня есть своя
  строка, строки называются существительными («Кластеры», а не «Управление
  кластерами»), и с заглавной буквы пишется только первое слово.
- В хедере стоит то, что важно всегда (область, аккаунт, тема). Собственные
  действия страницы ставьте в её `CPageHeader`, а не в верхнюю панель.
- Не собирайте вручную то, что уже даёт каркас: никаких своих верхней
  панели, бокового меню, дровера для телефона, контейнера для тостов или
  переключателя темы.

Далее: [Сборка страницы](pages.md).
