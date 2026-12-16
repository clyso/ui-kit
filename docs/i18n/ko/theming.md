# 테마와 밀도

테마는 `light`, `dark`, `hc`(고대비) 세 가지이고, 밀도는 `compact`, `cozy`,
`comfortable` 세 가지입니다. 둘 다 컴포넌트의 prop이 아니라 상위 요소에 붙는
속성입니다. 컴포넌트는 그 결과로 정해진 CSS 변수를 읽을 뿐, 지금 어떤 테마가
켜져 있는지는 알지 못합니다.

## 어디서든 바꾸기

```ts
import { useDensity, useTheme } from '@clyso/ui-kit';

const { theme, setTheme, resetTheme } = useTheme();
const { density, setDensity } = useDensity();

setTheme('dark'); // remembered for the next visit
resetTheme(); // forget the choice and follow the system again
setDensity('compact');
```

`theme`과 `density`는 읽기 전용입니다. 값을 직접 쓰면 저장된 선택을 건너뛰고
범위를 한정한 프로바이더와도 충돌하므로 setter 함수를 쓰세요.

## 페이지를 불러올 때 밝은 화면이 번쩍이지 않게 하기

테마는 앱이 시작될 때 설정됩니다. 그래서 시스템이 다크 모드이거나 다크
테마를 저장해 둔 경우에는 잠깐 라이트 테마가 먼저 보입니다. `themeScript()`는
앱이 실행되기 전에 `<html>`에 테마와 밀도를 설정하는 작은 스크립트를
돌려줍니다. 이 스크립트는 키트와 똑같이 동작합니다. 같은 저장된 선택을 읽고,
저장된 선택이 없으면 시스템 설정을 따릅니다. 페이지 `<head>`의 맨 위에
넣으세요. Vite에서는 다음과 같이 합니다.

```ts
// vite.config.ts
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';
import { themeScript } from '@clyso/ui-kit/theme-script';

export default defineConfig({
  plugins: [
    vue(),
    {
      name: 'theme-script',
      transformIndexHtml: () => [
        { tag: 'script', children: themeScript(), injectTo: 'head-prepend' },
      ],
    },
  ],
});
```

스크립트 내용을 복사하지 말고 패키지에서 가져오세요. 그래야 키트의 저장소
키나 테마가 바뀌어도 함께 맞춰집니다. 인라인 스크립트를 금지하는 내용 보안
정책(CSP)을 쓴다면 이 스크립트의 해시나 nonce를 허용해야 합니다.

## 페이지의 일부만 다른 테마로

밝은 페이지 안의 어두운 패널이나, `<html>`을 건드릴 수 없는 곳에 넣는 위젯에
씁니다.

```vue
<CConfigProvider theme="dark" target="self">
  <Panel />
</CConfigProvider>
```

## 밀도에 따라 바뀌는 것

`md` 크기의 컨트롤(버튼, 입력 필드)은 `compact`, `cozy`, `comfortable`에서
높이가 각각 30, 36, 44px이고, 안쪽 여백, 테이블 행, 텍스트도 함께 바뀝니다.
버튼의 `sm`, `lg`, `touch` 같은 고정 크기는 어느 밀도에서나 같습니다.

## 직접 만든 마크업에 스타일 주기

컴포넌트가 읽는 토큰을 똑같이 읽으면, 직접 만든 마크업도 따로 손대지 않아도
모든 테마와 밀도를 따라갑니다.

```css
.my-panel {
  padding: var(--space-6);
  color: var(--fg-1);
  background: var(--card-bg);
  border: var(--bw-hair) solid var(--card-border);
  border-radius: var(--radius-md);
}
```

색이나 크기를 값으로 직접 쓰지 마세요. 필요한 값에 맞는 토큰이 없다면 디자인
시스템에 빠진 부분이 있다는 뜻입니다. 하드코딩하지 말고 알려 주세요.

가장 자주 쓰게 될 토큰은 다음과 같습니다.

| 용도   | 토큰                                                                   |
| ------ | ---------------------------------------------------------------------- |
| 텍스트 | `--fg-1`(주 텍스트), `--fg-2`(본문), `--fg-3`(흐린 텍스트)             |
| 바탕   | `--bg`(페이지), `--card-bg`, `--bg-deep`                               |
| 선     | `--border`, `--card-border`, `--line`                                  |
| 상태   | `--success`, `--warning`, `--error`, `--info`와 각각의 `-ink`, `-tint` |
| 간격   | `--space-1` … `--space-12`(4px 단위)                                   |
| 밀도   | `--d-input-h`, `--d-text-base`, `--d-cell-py`, `--d-cell-px`           |
| 글꼴   | `--font-sans`, `--font-mono`, `--fs-xs` … `--fs-h1`                    |

전체 목록은 디자인 시스템에서 복사해 온 `src/tokens/colors_and_type.css`에
있습니다.

## 제목 글꼴

제목(`CTitle`, `--font-display`)에는 유료 글꼴인 NeueMachina(Pangram Pangram의
PP Neue Machina)를 씁니다. 키트는 글꼴 이름만 지정하고 파일은 넣지 않습니다.
라이선스가 있는 앱은 woff2 파일을 자기 애셋에 두고, 키트가 요구하는 이름으로
한 번 선언하면 됩니다.

```css
@font-face {
  font-family: 'NeueMachina';
  font-weight: 400 700;
  font-display: swap;
  src: url('./fonts/NeueMachina.woff2') format('woff2');
}
```

이 글꼴이 없으면 제목은 키트에 들어 있는 Noto Sans로 표시됩니다.

## 스타일시트가 페이지에 설정하는 것

`@clyso/ui-kit/styles`에는 컴포넌트뿐 아니라 디자인 시스템의 기본 스타일도
들어 있고, 그 영향은 컴포넌트 밖까지 미칩니다.

| 무엇을                                                                  | 어디에                               |                                                                                                      |
| ----------------------------------------------------------------------- | ------------------------------------ | ---------------------------------------------------------------------------------------------------- |
| 글꼴, 글자 크기와 줄 높이, 텍스트 색, 바탕                              | `html`, `body`                       | 디자인 시스템의 텍스트와 페이지                                                                      |
| `box-sizing: border-box`, 페이지 둘레 여백 없음                         | 모든 요소, `body`                    | 상자 크기에 안쪽 여백과 테두리가 포함됩니다. `content-box`가 필요한 부분은 그 요소에 직접 지정하세요 |
| 디스플레이 글꼴, 굵기, 바깥 여백; 본문 글꼴과 바깥 여백                 | `h1`–`h5`; `p`; `code`, `kbd`, `pre` |                                                                                                      |
| 링크 색, 밑줄 없음                                                      | `a`                                  |                                                                                                      |
| 테마 색의 얇은 스크롤바                                                 | 모든 요소                            | Windows의 기본 스크롤바는 너비가 17px                                                                |
| `prefers-reduced-motion: reduce`일 때 애니메이션과 트랜지션을 즉시 끝냄 | 앱의 요소를 포함한 모든 요소         | 디자인 시스템이 모든 제품에 요구하는 사항                                                            |
| 접두사 없는 변수: `--primary`, `--bg`, `--fg-1`, `--space-4`…           | `:root`                              | 디자인 시스템이 쓰는 이름 그대로                                                                     |

명시도가 더 높은 앱의 규칙은 이 설정을 모두 이깁니다. 예를 들어
`.article a { … }`가 `a`보다 우선합니다. 스피너처럼 움직임을 줄여 달라고 한
사용자에게도 계속 움직여야 하는 요소는, `CSpinner`처럼 따로
`prefers-reduced-motion` 블록을 두고 `!important`로 지속 시간을 지정합니다. 이
규칙 아래에서는 트랜지션이 실행되지 않으므로 `transitionend`도 발생하지
않습니다. 이 이벤트를 기다리는 앱 코드는 Vue의 `<Transition>`처럼 요소의
`transition-duration`이 `0s`일 때도 다음으로 넘어가야 합니다. `animationend`는
그대로 발생합니다. 앱의 변수 이름이 디자인 시스템의 변수 이름과 겹친다면 다른
이름으로 바꾸세요.
