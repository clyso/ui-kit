# 변경 내역

## 2.0.0-alpha.2

`unreleased`

### 호환성이 깨지는 변경

- `CHART_LABELS`, `changesInEnglish`, `foldInEnglish`, `shortcutsInEnglish`를 제거했습니다. 대신 `en`과 `extendLocale`을 쓰세요.

### 새 기능

- 10개 언어를 지원합니다(`CConfigProvider`의 `locale`, `setLocale`, `extendLocale`, `useLocale`, `plural`).
- `CLanguagePicker`를 추가했습니다.
- `CPlayer`를 추가했습니다.
- `CDashboard`를 추가했습니다.
- `CSplitter`와 `CSplitterPanel`을 추가했습니다.
- `CStack`과 `CSpace`를 추가했습니다.
- `CCodeEditor`를 추가했습니다.
- `CCoverPage`와 `CSignInPage`를 추가했습니다.
- `building`, `globe`, `grip-vertical`, `panel-left-open`, `panel-left-close`, `rewind`, `fast-forward` 아이콘을 추가했습니다.
- `CCodeBlock`, `CCodeEditor`, `CDiffView`가 33개 언어의 구문 강조를 지원합니다(`CODE_LANGUAGES`).
- `CDataTable`에 `virtualScroll`, `rowContextMenu`, `v-model:column-widths`를 추가했습니다.
- `CTree`와 `CTreeSelect`에 `virtualScroll`을 추가했습니다.
- `CTreeSelect`에 `checkStrictly`를 추가했습니다.
- `CSelect`에 `virtualScroll`, `remote`, `search` 이벤트를 추가했습니다.
- `CSelect`와 `CDropdown`에 `#icon` 슬롯을 추가했습니다.
- `CDropdown`의 `placement`에 `top-start`와 `top-end`를 추가했습니다.
- `CColumnPicker`에 `draggable`과 `size`를 추가했습니다.
- `CSidebar`에 `collapsedWidth`, `collapsible`, `hotkey`, `v-model:expanded-keys`를 추가했습니다.
- `CSlider`에 `showTooltip`, `formatTooltip`과 `--slider-thumb-scale`, `--slider-hover-band` 토큰을 추가했습니다.
- `CLineChart`에 `timestamps`, `fill`, `v-model:zoom`, `group`을 추가했고, 시리즈를 최대 다섯 개까지 그립니다.
- `CBarChart`에 `series`를 추가했습니다.
- 차트가 `--chart-palette-1`…`5` 토큰을 씁니다.
- `CTabs`에 `activationMode`를 추가했습니다.
- `configureToasts`에 `placement`를 추가했습니다. `useToast`와 `useDialog`가 앱의 컨텍스트를 받습니다.
- `CAlert`에 `banner`를 추가했습니다.
- `CLoading`에 `fullscreen`과 `#indicator` 슬롯을 추가했습니다.
- `CProgress`에 `steps`를 추가했습니다.
- `CGreetingBanner`에 `animated`를 추가했습니다.
- `CLedger`에 `loading`, `CCollapseTransition`에 `disabled`, `CStatCard`에 `locale`을 추가했습니다.
- `CButton`의 `soft`와 `ghost`에서 `info`, `success`, `warning`을 쓸 수 있습니다.
- `strictTemplates`를 위해 props 타입이 해당 요소의 네이티브 속성을 받습니다.
- 스타일시트가 모든 요소에 `box-sizing: border-box`를 지정하고 `body`의 여백을 없앱니다.

### 버그 수정

- `CInput`과 `CTextarea`가 IME 조합 중인 글자를 유지합니다.
- `CDateTimePicker`가 768px 미만에서 모바일 패널을 엽니다.
- `range`가 바뀌면 `CSlider`의 값도 그에 맞게 바뀝니다.
- `CForm`이 저장하는 동안 포커스를 유지합니다.
- `CModal`, `CDrawer`, `CCommandPalette`, `CDialog`, `CShortcutOverlay`가 서버에서 열린 상태로 렌더링되고, 포커스를 돌려주고, `KeepAlive` 안에서도 닫히며, `id`, `class`, `style`, `data-*`, `aria-*`를 다이얼로그에 전달합니다.
- `CSelect`가 `options`가 바뀌어도 고른 값의 레이블을 유지합니다.
- `CSidebar`가 첫 이동이 실패한 뒤에도 현재 페이지를 표시합니다.
- `CResult`의 활성 행이 강제 색상 모드에서도 보입니다.
- `CGreetingBanner`의 제목이 기본으로 `h1`입니다.
- `CTooltip`은 텍스트가 바뀌면 트리거를 따라갑니다.
- `CCard`는 내용 없이 설명만 있을 때도 아래 여백을 유지합니다.
- `CFooter`의 `centered`는 넓은 화면에서 링크와 정보를 각각 한 줄로 유지합니다.
- `CInput`, `CTextarea`, `CSelect`, `CTreeSelect`, `CTagInput`는 브라우저가 자동 완성해도 자체 색상을 유지합니다.
- `CHeader` 끝의 텍스트가 있는 고스트 버튼은 아이콘만 있는 버튼과 같은 좌우 여백을 가집니다.
- 아이콘도 텍스트도 없는 `CButton`이 `label`을 텍스트로 보여 줍니다.
- `dns` 아이콘이 DNS로 읽힙니다.

## 2.0.0-alpha.1

`2026-12-02`

- v2 첫 릴리스: Vue 3.5 기반 컴포넌트 91개, 테마 세 가지, 밀도 세 가지, 서버 렌더링.
