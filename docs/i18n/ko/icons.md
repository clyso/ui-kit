# 아이콘

키트는 선 아이콘 세트 하나를 씁니다. 24단위 그리드 위에 끝이 둥근 1.5 두께의
선으로 그리며, 아이콘은 주변 텍스트와 같은 색으로 표시됩니다. 세트는 디자인
시스템의 것입니다. 플레이그라운드의 CIcon 페이지에서 모든 아이콘을 이름과 함께
볼 수 있고, `COMPONENTS.md`에도 이름 목록이 있습니다.

## 아이콘 사용하기

```vue
<CIcon name="refresh" />

<CButton icon="refresh">Refresh</CButton>
```

세트에 있는 이름만 쓸 수 있습니다. `refesh` 같은 오타는 TypeScript가 잡아내서
편집기에 표시되고 빌드도 실패합니다. 그래서 아이콘이 들어갈 자리가 빈칸으로
보이는 일은 없습니다.

**크기.** `sm`(14)은 버튼과 촘촘한 행에, `md`(16)는 텍스트 안에(기본값),
`lg`(20)는 테이블 행과 목록에, `xl`(24)은 아이콘만 따로 놓을 때 씁니다.
`2xl`, `3xl`, `4xl`(32, 40, 48)은 카드, 섹션, 페이지의 결과 아이콘에 씁니다.
`inherit`를 주면 아이콘이 주변 텍스트와 같은 크기가 됩니다. 버튼 안에서는 버튼이
크기를 정합니다.

**색.** 아이콘에는 자기 색이 없습니다. 주변 텍스트에 `color`를 지정하세요.

**의미.** 같은 뜻의 텍스트 옆에 있는 아이콘은 장식이므로 스크린 리더에서
숨겨집니다. 아이콘만 단독으로 쓸 때는 `aria-label`을 주세요.

```vue
<CIcon name="warning" aria-label="Warning" />
```

버튼이나 메뉴 행에서 아이콘은 텍스트 앞에 놓입니다. `icon` prop이 아이콘을 그
자리에 두며, 텍스트 뒤에 두는 prop은 없습니다.

## 필요한 아이콘이 세트에 없을 때

누군가를 기다릴 필요는 없습니다. 아이콘을 애플리케이션에 추가해서 쓰고, 하던
일을 계속하세요.

**1. 직접 그리거나 [Lucide](https://lucide.dev)에서 가져오세요.** Lucide도 같은
그리드에 같은 둥근 선 끝으로 그려서, 세트의 아이콘과 나란히 두어도 잘
어울립니다. 라이선스(ISC)는 저작권 고지만 남기면 되므로 출처를 주석으로 남겨
두세요.

세트에 어울리는 아이콘의 조건은 다음과 같습니다.

- 24 × 24 그리드
- 면이 아니라 선으로 그림. 작게 채워진 부분은 `fill="currentColor"`로 그림
- `stroke`, `stroke-width`, 색 속성을 넣지 않음. `CIcon`이 설정함
- `<path>`, `<circle>`, `<rect>`, `<ellipse>`, `<line>`, `<polyline>`만 씀

**2. 앱이 시작될 때 한 번 등록하세요.** 애플리케이션의 아이콘은 모두 파일 하나에
모아 두세요.

```ts
// src/icons.ts
import { registerIcons } from '@clyso/ui-kit';

declare module '@clyso/ui-kit' {
  interface IconRegistry {
    'crush-osd': true;
    gauge: true;
  }
}

registerIcons({
  'crush-osd': '<path d="M6 3h12v18H6z" /><path d="M9 17h6" />',
  // Lucide `gauge` (ISC)
  gauge: '<path d="m12 14 4-4" /><path d="M3.34 19a10 10 0 1 1 17.32 0" />',
});
```

```ts
// main.ts
import './icons';
```

이제 `<CIcon name="gauge">`와 `<CButton icon="gauge">`가 동작하고, 세트의 다른
아이콘처럼 타입 검사도 받습니다.

**3. 다른 애플리케이션에서도 같은 아이콘이 필요해지면** 그 아이콘은 디자인
시스템에 들어가야 합니다. 디자이너에게 세트에 추가해 달라고 요청하고, 키트에
들어오면 애플리케이션에서 지우세요. 이름이 같다면 다른 곳은 고칠 필요가
없습니다.

CRUSH 트리의 `crush-osd`나 `crush-rack`처럼 한 제품에서만 의미가 있는 아이콘은
계속 그 제품에 둡니다.

## 세트의 아이콘 바꾸기

`registerIcons`로 애플리케이션 안에서 세트의 아이콘을 바꿀 수도 있습니다.
디자인 시스템에 반영될 때까지 잠시 고쳐 쓰는 용도이지, 세트의 스타일을 바꾸는
수단이 아닙니다.

## 메인테이너용: 세트 업데이트하기

세트는 디자인 시스템의 `assets/icons.svg`를 복사한 `src/icons/icons.svg`입니다.
새 아이콘을 가져오려면 다음과 같이 합니다.

1. `<symbol>` 요소를 디자인 시스템의 것으로 바꿉니다.
2. `yarn icons:generate`를 실행합니다. `CIcon`이 읽는 `src/icons/icons.ts`를
   다시 만들며, 실행하기 전까지 `yarn lint`가 실패합니다.
3. `COMPONENTS.md`에 새 이름이 나오도록 `yarn docs:components`를 실행합니다.

잘못된 아이콘은 여기가 아니라 디자인 시스템에서 고칩니다.
