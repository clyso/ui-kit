# 언어

셀렉트의 “지우기”, 테이블의 빈 상태, 닫기 버튼에서 스크린 리더가 읽어 주는
말처럼 키트가 직접 보여 주는 문구는 **로케일**에서 가져옵니다. 영어는 기본으로
들어 있습니다. 다른 언어로 화면을 보여 주는 앱은 루트에서 한 번만 키트에 그
언어를 넘기면 됩니다.

## 언어 고르기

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

언어마다 모듈이 따로 있어서 앱에는 가져온 언어만 들어갑니다. 날짜와 숫자는
로케일의 `code`를 따릅니다(`de`라면 14.12.2026, 1.234,5). 로케일을 지정하지
않으면 문구는 영어로, 날짜와 숫자는 브라우저 언어의 형식으로 표시됩니다.

실행 중에 언어를 바꾸려면 프로바이더의 `locale`을 앱에서 바꾸는 값에
바인딩하세요. 언어는 헤더의 `CLanguagePicker`로 고릅니다.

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

루트에 `CConfigProvider`가 없는 앱이라면 `setLocale(de)`를 한 번 호출하세요.
`target="self"`와 별도의 `locale`을 준 프로바이더 안에서는 페이지의 그 부분만
다른 언어로 표시됩니다.

## 일부 문구만 바꾸기

문구를 지정하는 prop(`clearLabel`, `emptyText`)은 컴포넌트 하나에서만 문구를
바꿉니다. 앱 전체에서 바꾸려면 `extendLocale`을 쓰세요. 로케일에서 지정한
문구만 바꾸고 나머지는 그대로 둡니다.

```ts
import { en, extendLocale } from '@clyso/ui-kit';

export const locale = extendLocale(en, {
  dataTable: { empty: 'No volumes yet' },
});
```

## 키트 컴포넌트 안에서

컴포넌트가 화면에 보여 주거나 스크린 리더가 읽어 주는 문구는 모두 영어 로케일
`src/i18n/en/`의 해당 컴포넌트 섹션(`select`, `dataTable`)에 있습니다. 여러
컴포넌트가 함께 쓰는 문구는 `common`에 있고, 문구마다 한 가지 뜻으로만 씁니다.
컴포넌트는 `useLocale()`로 문구를 읽습니다. 문구를 지정하는 prop은 그대로 두되
기본값을 `undefined`로 하고, 값이 주어지면 그 값을 씁니다.

```ts
const locale = useLocale();
const clear = computed(() => props.clearLabel ?? locale.value.common.clear);
```

숫자가 들어가는 문구는 `(count: number) => string` 함수이므로, 언어마다 자기
방식대로 표현할 수 있습니다. `plural(code, count, forms)`는 그 언어의 규칙에
맞는 형태를 고릅니다. 컴포넌트가 날짜나 숫자를 쓸 때는 `useLocaleCode()`를
씁니다. 앱에서 정한 언어를, 정한 언어가 없으면 브라우저의 언어를 돌려줍니다.
키마다 그 문구가 어디에 표시되는지 설명하는 주석이 달려 있습니다. 번역하는
사람은 이 주석을 보고 번역합니다.
