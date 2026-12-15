# 타이포그래피

앱의 모든 제목과 텍스트는 키트의 타입 스케일에 따라 모양이 정해집니다. 제목에는
`CTitle`, 텍스트에는 `CText`, 이 두 컴포넌트를 씁니다. 글자 크기, 글꼴, 텍스트
색을 직접 지정하지 마세요. 스케일에서 가장 가까운 단계를 골라야 앱 전체가
한결같이 읽힙니다.

## 제목

`CTitle`에는 여섯 단계가 있습니다. `level`은 크기와 함께 태그도 정하므로,
페이지의 제목 구조도 이 단계를 따릅니다.

| 단계 | 크기 | 태그 | 용도                         |
| ---- | ---- | ---- | ---------------------------- |
| `1`  | 26px | `h1` | 페이지에 하나뿐인 제목       |
| `2`  | 22px | `h2` | 페이지의 섹션                |
| `3`  | 20px | `h3` | 섹션 안의 블록, 큰 결과 화면 |
| `4`  | 18px | `h4` | 드로어, 작은 결과 화면       |
| `5`  | 16px | `h5` | 모달, 알림                   |
| `6`  | 14px | `h6` | 카드                         |

<!-- live: type-titles -->

```vue
<CTitle :level="2">Replication policies</CTitle>

<!-- The text font, for a heading that should not stand out -->
<CTitle :level="4" font="sans">Cluster health</CTitle>

<!-- A modal's title: looks like level 5, is an h2 -->
<CTitle :level="5" tag="h2">Pause replication?</CTitle>

<!-- A hero title: the display size, the tag still from the level -->
<CTitle :level="1" size="display">Good morning</CTitle>
```

페이지의 제목 구조상 단계와 다른 태그가 필요하면 `tag`로 지정하세요(`h1`–`h6`,
제목 요소가 아닌 제목이라면 `span`). 크기는 단계의 크기 그대로입니다.

`font`는 `accent`(디스플레이 글꼴, 기본값)나 `sans`(본문 글꼴)입니다. `size`는
단계의 크기 대신 원하는 픽셀 크기를 지정합니다. 인사말 배너의 32px, 36px처럼
히어로 제목에만 쓰세요.

## 텍스트

`CText`는 키트의 스케일을 따르는 텍스트입니다. 인터페이스의 텍스트는 13px이고,
페이지의 텍스트도 13px입니다. 키트가 `body`와 `p`를 이 크기로 설정합니다. 아래
크기는 밀도가 ‘보통’일 때의 값입니다. ‘좁게’에서는 각각 1px 작아지고 ‘넓게’에서는
1px 커지며, 어느 경우에도 10px보다 작아지지 않습니다.

| Prop         | 크기 | 용도                                                        |
| ------------ | ---- | ----------------------------------------------------------- |
| `size="lg"`  | 15px | 읽는 글의 문단: 도움말, 페이지 제목 아래의 설명             |
| `size="md"`  | 13px | 인터페이스의 텍스트: 기본값이라 따로 지정할 필요가 없습니다 |
| `size="sm"`  | 12px | 무언가 옆에 붙는 보조 텍스트: 두 번째 줄, 캡션              |
| `size="xs"`  | 11px | 문장이 아닌 메타 정보: 시각, 개수, 힌트                     |
| `size="2xs"` | 10px | 태그나 배지 안, 차트의 축                                   |
| `eyebrow`    | 10px | 블록 위에 붙는 대문자 레이블                                |
| `mono`       | —    | ID, 버전, 열 안의 숫자                                      |

규칙은 이렇습니다. 특별한 이유가 없으면 `md`를 씁니다. 한 단계 작으면 보조
텍스트, 두 단계 작으면 메타 정보입니다. `2xs`는 작은 도형 안이나 차트에서만,
`lg`는 문단에서만 씁니다.

작은 단계끼리는 픽셀이 아니라 색으로 구분합니다. `tone="muted"`는 보조적인
것을 회색으로 흐리게, `tone="strong"`은 눈에 띄어야 하는 것을 더 밝게 하고,
`strong`은 단어를 굵게 합니다. 작은 텍스트는 대개 `muted`입니다.

| Prop            | 색             | 용도                                           |
| --------------- | -------------- | ---------------------------------------------- |
| `tone="strong"` | 가장 밝은 색   | 꼭 보여야 하는 이름이나 숫자                   |
| (기본값)        | 놓인 자리의 색 | 그 밖의 모든 텍스트: 놓인 자리의 색을 따릅니다 |
| `tone="muted"`  | 회색           | 메타 정보, 힌트, 보조적인 것                   |

<!-- live: type-text -->

```vue
<CText tag="p" size="lg">Object lock keeps every version for 30 days.</CText>
<CText tone="strong">ceph-node-04</CText>
<CText size="xs" tone="muted">Updated 4 min ago</CText>
<CText eyebrow>Capacity by tier</CText>
<CText mono>req-7b4e2f9a-3c1d</CText>
```

`CText`는 `span`입니다. `tag="p"`를 주면 문단이 되고, `tag="div"`를 주면 블록이
됩니다. 읽는 글의 문단은 한 줄에 70자 정도가 알맞으며, 너비는 레이아웃에서
정합니다.

## 링크

링크는 `CButton`으로 만듭니다.

- `variant="link" color="primary"`는 문장 안에 들어가는 링크이며 링크 색으로
  표시됩니다.
- `variant="link"`는 다른 내용 옆에 조용히 놓이는 회색 동작 버튼입니다.
  “자세히 보기”, “모두 보기” 같은 것입니다.

둘 다 주변 텍스트의 크기를 따릅니다.

## 코드

텍스트 안의 ID나 버전에는 `CText mono`, 명령어나 파일에는 `CCodeBlock`, 단축키에는
`CKbd`를 씁니다.
