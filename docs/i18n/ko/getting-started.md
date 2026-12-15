# 시작하기

`@clyso/ui-kit`은 CLYSO 디자인 시스템의 Vue 3 컴포넌트 라이브러리입니다.
피어 의존성은 Vue 3.5.3 이상 하나뿐이고, 밑에 깔린 UI 프레임워크도 없습니다.

## 설치

```bash
yarn add -E @clyso/ui-kit@alpha
```

키트가 알파 단계인 동안에는 `alpha` 태그로 설치하고 버전을 정확히 고정하세요
(`-E`, npm이라면 `npm install -E @clyso/ui-kit@alpha`). 고정하지 않으면 prop
이름을 바꿀 수도 있는 다음 알파 버전이 저절로 설치됩니다.

## 설정

애플리케이션 진입점에서 스타일시트를 한 번 가져오세요. 스타일시트에는 본문
글꼴(제목 글꼴은 앱에서 정합니다. [테마와 밀도](theming.md#제목-글꼴) 참고),
세 테마의 팔레트, 밀도 스케일, 컴포넌트 수준의 토큰이 들어 있습니다.

```ts
// main.ts
import { createApp } from 'vue';
import '@clyso/ui-kit/styles.css';
import App from './App.vue';

createApp(App).mount('#app');
```

애플리케이션을 `CConfigProvider`로 감싸세요. `CConfigProvider`는 `<html>`에
`data-theme`과 `data-density`를 설정하고, 모든 컴포넌트는 이 속성을 보고 테마를
적용합니다. 모달이나 툴팁처럼 컴포넌트 트리 밖에 렌더링되는 컴포넌트도
마찬가지입니다.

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

prop을 하나도 주지 않으면 방문자가 저장해 둔 선택을 복원하고, 저장된 선택이
없으면 시스템 설정을 따릅니다. 대비를 높이는 설정이면 `hc`, 다크 모드면
`dark`, 그 밖에는 `light`가 됩니다.

## 컴포넌트 사용하기

모든 컴포넌트는 이름 있는 내보내기(named export)입니다. 파일에서 쓰는
컴포넌트만 가져오세요.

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

다른 페이지로 이동하는 버튼에는 `to`(vue-router의 `RouterLink`를 쓰므로
라우터가 설치되어 있어야 합니다)나 `href`를 주세요.

## 템플릿 타입 검사

`vue-tsc`를 쓴다면 앱의 `tsconfig.app.json`에서 `strictTemplates`를 켜세요.
그러면 prop 이름을 잘못 쓴 경우(`wrap` 대신 `nowrap`) 아무 일도 하지 않는
속성으로 조용히 넘어가지 않고 오류가 납니다.

```json
{
  "vueCompilerOptions": {
    "strictTemplates": true,
    "dataAttributes": ["data-*"]
  }
}
```

컴포넌트는 속성이 전달되는 요소의 네이티브 속성과 리스너도 받습니다. `id`,
`aria-label`, `CInput`의 `autocomplete`, `@focus` 같은 것입니다. 그 요소가
무엇인지는 `COMPONENTS.md`의 해당 컴포넌트 섹션에 나와 있습니다.
`dataAttributes`를 설정하면 키트 컴포넌트에서도, 일반 요소에서도 `data-*`
속성을 쓸 수 있습니다.

## 서버 렌더링

키트는 서버(Nuxt, Vite SSR)에서도 렌더링됩니다. 각 컴포넌트는 자기 CSS를
가져오는데 Node는 CSS를 불러오지 못합니다. 그래서 Vuetify와 마찬가지로, 서버
빌드가 키트를 Node에 맡기지 않고 직접 번들에 넣어야 합니다.

```ts
// vite.config.ts
export default defineConfig({ ssr: { noExternal: ['@clyso/ui-kit'] } });

// nuxt.config.ts
export default defineNuxtConfig({ build: { transpile: ['@clyso/ui-kit'] } });
```

브라우저에서만 할 수 있는 일은 페이지가 뜰 때까지 기다립니다. 예를 들어
터미널은 마운트된 다음에 xterm과 그 스타일시트를 불러옵니다.

## 더 찾아볼 곳

- **플레이그라운드**(이 저장소에서 `yarn dev`)에서는 모든 컴포넌트를 모든
  상태로, 예제마다 코드와 함께 볼 수 있습니다. 테마와 밀도는 헤더에서
  바꿉니다.
- **`COMPONENTS.md`에는** 모든 컴포넌트의 props, 이벤트, 슬롯과 모든 아이콘
  이름이 나와 있고, `docs/components/`에는 같은 내용이 컴포넌트마다 파일
  하나로 들어 있습니다. 둘 다 소스에서 생성하므로 내용이 낡을 일이 없습니다.
  편집기의 AI 어시스턴트에게는 `llms.txt`를 알려 주세요. 규칙과 컴포넌트
  목록이 들어 있어서, 어시스턴트는 실제로 쓰는 컴포넌트의 파일만 열어 봅니다.
- **다른 가이드**: [앱 셸](app-shell.md)(모든 콘솔의 바탕이 되는 틀),
  [페이지 만들기](pages.md)(목록, 상세, 폼, 대시보드 페이지를 만드는 방법),
  [테마와 밀도](theming.md), [아이콘](icons.md).

## 한 페이지에 Vue 앱이 둘일 때

ID는 Vue의 `useId()`로 만드는데, 그 카운터는 앱마다 따로 있습니다. 그래서 같은
페이지에 마운트된 두 앱은 같은 ID를 만들고, `<label for>`가 엉뚱한 입력 필드를
가리킬 수 있습니다. 다른 사람의 페이지에 위젯을 넣을 때처럼 앱을 둘 이상
마운트한다면 앱마다 다른 접두사를 지정하세요.

```ts
app.config.idPrefix = 'chorus';
```
