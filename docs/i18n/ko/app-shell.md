# 앱 셸

CLYSO 콘솔은 모두 같은 방식으로 만듭니다. 앱을 `CConfigProvider` 하나로 감싸고,
그 안에 `CLayout`을 하나 두고, 레이아웃의 슬롯을 키트의 바로 채웁니다. 이
구조는 `App.vue`에서 한 번만 만들고, 페이지는 가운데만 채웁니다.

```
CConfigProvider          모달까지 포함해 모든 곳의 테마와 밀도
└─ CLayout               틀: 헤더, 메뉴, 페이지, 푸터, 휴대폰용 바
   ├─ #header   CHeader      브랜드 · 앱에 필요한 것 · 테마와 밀도
   ├─ #sidebar  CSidebar     데이터로 정의한 메뉴
   ├─ default   RouterView   페이지(페이지 만들기 참고)
   ├─ #footer   CFooter      링크, 저작권, 빌드 정보
   └─ #bottombar CBottomBar  휴대폰 전용: 가장 자주 가는 곳 2~5개
```

## App.vue 전체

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

## 각 부분의 역할

- **`CConfigProvider`**: 모든 것을 감싸도록 하나만 둡니다. `<html>`에
  `data-theme`과 `data-density`를 설정하므로, 컴포넌트 트리 밖에 렌더링되는
  모달, 드로어, 툴팁, 토스트에도 테마가 적용됩니다. prop을 주지 않으면 방문자가
  저장해 둔 선택이나 시스템 설정을 따릅니다. 자세한 내용은
  [테마와 밀도](theming.md)를 보세요.
- **`CLayout`**: 화면의 틀입니다. 넓은 화면에서는 헤더가 맨 위를 가로지르고,
  메뉴는 왼쪽, 페이지는 그 옆, 푸터는 페이지 맨 아래에 놓입니다. 768px보다
  좁으면 저절로 휴대폰 레이아웃으로 바뀝니다. 헤더는 위에 고정되고, 메뉴는
  헤더의 ☰ 버튼으로 여는 드로어가 되며, `#bottombar`는 화면 아래쪽에 떠
  있습니다. 페이지에서 이를 따로 처리할 일은 없습니다. 예외는 페이지가 직접
  화면 아래쪽에 붙이는 바뿐입니다.
  [페이지 하단에 고정된 바](#페이지-하단에-고정된-바)를 참고하세요.
- **`CHeader`**: `#brand`(`CLogo`), 그 뒤의 `#start`(범위나 클러스터 전환),
  오른쪽 끝으로 밀리는 `#end`(동작 버튼, 계정, `CThemePicker`,
  `CDensityPicker`)로 이루어집니다. 휴대폰에서는 자리가 모자라 들어가지 못한
  것이 ⋮ 버튼으로 여는 `#sheet`로 들어가고, `#end`는 `mobile`을 받아서 무엇을
  남길지 정합니다.
- **`CSidebar`**: 메뉴를 마크업이 아니라 데이터(`groups`)로 정의합니다. `to`가
  있는 행은 링크이며, 라우트를 보고 저절로 현재 페이지로 표시됩니다. `count`는
  그 페이지에 항목이 몇 개 있는지 보여 주고, `pinned` 그룹은 메뉴 맨 아래에
  놓입니다. `collapsible`이 있는 그룹은 제목 아래로 접힙니다
  (`v-model:expandedKeys`, 사용자가 닫기 전까지는 모든 그룹이 열려 있습니다).
  그룹 안의 행이 현재 페이지가 되면 그룹이 저절로 열립니다. 메뉴는 아이콘만
  남은 좁은 레일로 접히므로(`v-model:collapsed`) 모든 행에 `icon`이 있어야
  합니다. `:collapsed-width="0"`을 주면 메뉴가 페이지의 자리를 전혀 차지하지
  않습니다. 페이지는 전체 너비를 쓰고, 메뉴는 가장자리의 탭에서 페이지 위로
  미끄러져 나오며, 항목을 고르거나 바깥을 클릭하거나 Esc 키를 누르면 다시
  닫힙니다.
- **`CFooter`**: 링크와 메타 정보 행(저작권, 버전)입니다. 메뉴가 없는
  페이지라면 `centered`를 주세요.
- **`CBottomBar`**: 휴대폰 전용이며 2~5곳을 담습니다. 나머지는 모두 메뉴
  드로어에 있습니다.

## 설정할 필요가 없는 것

- **토스트**: 페이지든 스토어든 어디서나 `useToast()`를 호출하면 화면 오른쪽
  위, 헤더 아래에 토스트가 쌓여 나타납니다. 따로 마운트할 컴포넌트는 없습니다.

  ```ts
  const toast = useToast();
  toast.success('Bucket deleted');
  ```

  토스트의 `description` 렌더 함수와 `useDialog()`로 연 다이얼로그의 렌더
  함수에서는 앱의 라우터, 전역 컴포넌트, 플러그인, `app.provide`를 쓸 수
  있습니다. 컴포넌트 안에서 호출하면 `useToast()`와 `useDialog()`가 그
  컴포넌트의 앱을 씁니다. 첫 토스트를 띄울 수도 있는 스토어라면 앱의
  컨텍스트를 `useToast(app._context)`로 넘기세요.

  토스트를 다른 위치에 띄우려면 `main.ts`에서 한 번 설정하세요.
  `configureToasts({ placement: 'bottom-right' })`처럼 다른 모서리나, 위쪽
  또는 아래쪽 가장자리의 가운데(`top`, `bottom`)를 지정할 수 있습니다. 아래쪽에
  두면 토스트는 휴대폰의 `CBottomBar` 위에 쌓입니다.

- **모달과 드로어**는 코드에 쓴 자리에서 렌더링되고(`v-model:show`를 준
  `CModal`, `CDrawer`), 알아서 페이지 위로 올라옵니다.
- **휴대폰인지 아닌지**: 레이아웃 안에서는 `useLayout()`이 `isMobile`과 메뉴를
  여닫는 `openSidebar` / `closeSidebar`를 돌려주고, `useViewport()`는 어디서나
  `isMobile`을 돌려줍니다.

## 시스템 전체에 관한 알림

오늘 밤 점검, 장애, 곧 만료되는 라이선스처럼 모든 페이지에 해당하는 소식은
`banner`를 준 `CAlert`로 알립니다. 창 전체를 가로지르는 각진 띠 모양입니다.
`#header` 슬롯 안, `CHeader` 앞에 넣으세요. 레이아웃이 배너를 헤더와 함께
높이에 넣어 계산하므로 아래의 메뉴는 제자리를 지키고, 토스트는 둘 아래에
나타나며, 페이지를 스크롤하면 배너도 헤더와 함께 올라갑니다. 휴대폰에서는
헤더 슬롯이 위에 고정되어 배너도 함께 고정되므로 `closable`을 주세요.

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

## 메뉴가 없는 페이지

메뉴 없이 따로 서는 페이지(제품의 시작 페이지, 처음 실행할 때의 환영
페이지)는 `CCoverPage`로 만들고, 해당 라우트에서 앱의 `CLayout` 대신
렌더링합니다. 최소한의 헤더, 기본 슬롯에 넣는 페이지 내용, 푸터로 이루어지며,
그 뒤에서는 포인터를 따라가는 빛을 받으며 물결이 움직입니다. 로그인 페이지는
`CSignInPage`입니다. 가운데에 폼이 든 카드를 둔 커버 페이지입니다. 앱을 둘로
나누지 말고 라우트에 따라 바꾸세요.

## 페이지 하단에 고정된 바

휴대폰에서는 `CBottomBar`가 화면 아래쪽에 떠 있고, `CLayout`은 페이지 아래에
`--layout-bottombar-room`만큼(여기에 휴대폰의 안전 영역을 더해) 공간을 비워
두어 페이지의 끝이 하단 바에 가려지지 않게 합니다. 하지만 긴 폼 아래의 Save,
Discard 버튼처럼 페이지가 직접 아래쪽에 붙이는 바는 하단 바 뒤에 가려집니다.
휴대폰에서는 이런 바를 같은 높이만큼 올리세요. 휴대폰인지는
`useViewport().isMobile`로 알 수 있습니다. `#bottombar`가 없는 앱이라면
`bottom: 0`을 그대로 두면 됩니다.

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

## 규칙

- 앱마다 `CConfigProvider`와 `CLayout`은 하나씩만 둡니다. 페이지 안에 레이아웃을
  또 두지 마세요.
- 메뉴는 앱의 지도입니다. 최상위 페이지마다 메뉴 행이 하나씩 있어야 하고, 행
  이름은 명사로 씁니다(“클러스터 관리”가 아니라 “클러스터”). 영어라면 첫 단어만
  대문자로 씁니다.
- 헤더에는 언제나 필요한 것(범위, 계정, 테마)만 둡니다. 페이지의 동작 버튼은
  상단 바가 아니라 그 페이지의 `CPageHeader`에 둡니다.
- 셸이 이미 주는 것을 직접 만들지 마세요. 상단 바, 사이드 메뉴, 휴대폰용
  드로어, 토스트 컨테이너, 테마 전환 버튼을 따로 만들지 않습니다.

다음: [페이지 만들기](pages.md).
