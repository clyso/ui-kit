# API 규칙

같은 개념은 어느 컴포넌트에서나 같은 이름으로 부릅니다. 키트를 바탕으로
컴포넌트를 직접 만들 때도 같은 이름을 쓰세요.

## Props

| 개념                                                                        | 이름                                                                  |
| --------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| 열려 있는지 닫혀 있는지                                                     | `show`, `v-model:show`                                                |
| 나타나기 전과 사라지기 전에 기다리는 시간                                   | `showDelay`, `hideDelay`                                              |
| 진행 정도(0~100)                                                            | `percentage`                                                          |
| 의미에 따른 색: `neutral`, `primary`, `info`, `success`, `warning`, `error` | `color`                                                               |
| 버튼의 모양: `solid`, `outline`, `soft`, `ghost`, `link`                    | `variant`                                                             |
| 단계나 파일처럼 진행되는 작업의 상태                                        | `status`                                                              |
| 무엇의 한 종류인지(버튼이나 필드의 HTML 타입도 포함)                        | `type`                                                                |
| 텍스트의 강조 정도: `default`, `strong`, `muted` (`CText`)                  | `tone`                                                                |
| 화면에 보이는 텍스트                                                        | `label`                                                               |
| 스크린 리더만 읽는 이름                                                     | `aria-label`                                                          |
| 화면에 보이는 기본 제공 텍스트                                              | `…Text`: `emptyText`, `confirmText`                                   |
| 스크린 리더만 읽는 기본 제공 이름                                           | `…Label`: `closeLabel`, `clearLabel`                                  |
| 목록에 보여 줄 것: 페이지, 탭, 단계, 링크                                   | `items`                                                               |
| 선택기가 보여 주는 선택지                                                   | `options`                                                             |
| 레코드: 행, 노드, 측정값                                                    | `data`                                                                |
| 차트의 시리즈: 꺾은선형 차트의 선, 그룹 막대에서 각 값의 이름               | `series`                                                              |
| 시간 축에 놓이는 각 측정값의 시각(ms)                                       | `timestamps`                                                          |
| 시간 축을 확대한 기간, `[from, to]`                                         | `v-model:zoom`                                                        |
| 커서 하나를 함께 쓰는 차트: 차트마다 같은 이름을 줍니다                     | `group`                                                               |
| 현재 값                                                                     | `v-model`                                                             |
| 목록에서 고른 항목                                                          | `v-model:selectedKey`                                                 |
| 체크박스로 선택한 행                                                        | `checkable`, `v-model:checkedKeys`; 테이블은 `v-model:checkedRowKeys` |
| 자기 행에만 해당하는 체크박스: 폴더만 선택하고 안의 항목은 그대로 둡니다    | `checkStrictly`                                                       |
| 펼친 행                                                                     | `v-model:expandedKeys`; 테이블은 `v-model:expandedRowKeys`            |
| 드래그해서 항목의 순서를 바꿈(Element, Naive, Ant의 `draggable`)            | `draggable`                                                           |
| 행이 수천 개일 때 화면에 보이는 행만 렌더링                                 | `virtualScroll`                                                       |
| 입력하면 일치하지 않는 항목을 숨김                                          | `filterable`                                                          |
| 숨기지 않고 입력한 내용을 찾음(터미널 출력)                                 | `searchable`                                                          |
| 입력한 텍스트                                                               | `v-model:search`                                                      |
| 직접 정한 일치 방식                                                         | `filterMethod`                                                        |
| 필터 컨트롤을 보여 줌; 고른 범주                                            | `showFilter`; `v-model:filter`                                        |
| 빈 상태의 텍스트; 일치하는 항목이 없는 필터의 텍스트                        | `emptyText`; `noMatchText`, `noMatchDescription`                      |
| 제목 아래의 한 줄                                                           | `description`                                                         |
| 맨 아래의 작은 한 줄                                                        | `note`                                                                |
| 항목이 놓이는 방향: `horizontal`, `vertical` (스택의 항목, 스플리터의 패널) | `direction`                                                           |
| 패널의 크기(픽셀 또는 퍼센트); 크기의 한계                                  | `v-model:size`; `min`, `max`                                          |
| 완전히 접었다가 다시 펼칠 수 있는 패널                                      | `collapsible`                                                         |
| 렌더링할 요소                                                               | `tag`                                                                 |
| 텍스트가 잘리기 전까지 보이는 줄 수                                         | `lineClamp`                                                           |
| 항목의 키                                                                   | `Key`: 문자열 또는 숫자                                               |

다음 다섯 이름은 각각 한 가지만 뜻하지만, 다른 곳에서 흔히 쓰는 뜻과는
다릅니다.

- `size`는 크기 단계(`sm`, `md`, `lg`)에서 컴포넌트의 크기를 뜻합니다. 다만
  `CUploadItem`에서 파일의 `size`는 `File.size`처럼 바이트 수입니다.
- `CModal`, `CDialog`, `CPopconfirm`의 `danger`는 색이 아니라 동작 방식을
  정합니다(경고 다이얼로그가 되고 취소 버튼에 포커스가 갑니다). 되돌릴 수 없는
  동작의 버튼은 `color="error"`를 준 `solid`나 `outline` 버튼입니다. `soft`와
  `ghost`에서 `error`는 실패를 나타내는 색입니다(예: 오류 얼럿 안의 다시 시도
  버튼).
- `title`은 단계, 앵커, 카드, 다이얼로그 같은 것의 제목 텍스트입니다. 목록
  항목의 텍스트는 `label`입니다.
- `CProgress`의 `steps`는 숫자이며, 진행 막대를 나누는 칸의 수입니다(Ant
  `Progress`와 같습니다). 단계의 목록은 `items`입니다.
- `CLineChart`의 `group`은 문자열이며, 커서 하나를 함께 쓰는 차트들의
  이름입니다. 항목의 그룹은 `{ key, label, children }`입니다.

## 항목 필드

그룹은 `{ key, label, children }`입니다. 항목에는 `key`와 `label`이 있고,
단계와 앵커에는 `title`이 있습니다. 트리 행의 끝에 붙는 텍스트는 `suffix`입니다.

## 이벤트

`v-model`마다 `update:<model>`이 있고, 항목을 고르면 `select`가 발생합니다.
그 밖에 `clear`, `remove`, `confirm`, `cancel`이 있으며, 목록의 끝에 가까워지면
`load-more`가 발생합니다(이전 줄을 불러오는 로그는 `load-older`를 발생시키고,
불러온 줄을 맨 위에 붙입니다). 패널 사이의 바를 드래그하면 `resize-start`,
`resize`, `resize-end`가 발생하고, 패널을 접거나 펼치면 `collapse`가
발생합니다(Element Plus `Splitter`와 같습니다).

## 슬롯

| 위치                                                    | 이름                  |
| ------------------------------------------------------- | --------------------- |
| 블록의 위쪽, 블록의 아래쪽                              | `#header`, `#footer`  |
| 블록의 텍스트 안에 놓이는 버튼(얼럿, 결과, 페이지 헤더) | `#actions`            |
| 제목 줄의 끝                                            | `#extra`              |
| 필드에서 값의 앞과 뒤; 행의 끝                          | `#prefix`, `#suffix`  |
| 마크업이 들어간 제목이나 레이블                         | `#title`, `#label`    |
| 마크업이 들어간 오버레이의 내용                         | `#content`            |
| 빈 상태, 일치하는 항목이 없는 상태                      | `#empty`, `#no-match` |
