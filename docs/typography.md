# Typography

Every heading and every piece of text in an app takes its look from the
kit's type scale, through two components: `CTitle` for headings and
`CText` for text. Do not set a font size, a font or a text colour by hand:
take the step of the scale that is closest, so the whole app reads as one.

## Headings

`CTitle` has six levels. `level` picks the size and is also the tag, so the
page's outline follows it.

| Level | Size  | Tag  | Use it for                               |
| ----- | ----- | ---- | ---------------------------------------- |
| `1`   | 26 px | `h1` | The one title of a page                  |
| `2`   | 22 px | `h2` | A section of a page                      |
| `3`   | 20 px | `h3` | A block inside a section, a large result |
| `4`   | 18 px | `h4` | A drawer, a small result                 |
| `5`   | 16 px | `h5` | A modal, a notification                  |
| `6`   | 14 px | `h6` | A card                                   |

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

`tag` sets another tag than the level's when the page's outline needs it
(`h1`–`h6`, or `span` for a title that is not a heading); the size stays
the level's.

`font` is `accent` (the display font, the default) or `sans` (the text font).
`size` takes any size in pixels over the level's; keep it for a hero title,
as the greeting banner's 32 and 36 px.

## Text

`CText` is text on the kit's scale. The interface's text is 13 px, and so
is a page's: the kit sets `body` and `p` to it. Sizes below are cozy's;
compact takes each a pixel smaller, comfortable a pixel larger, and none is
ever under 10 px.

| Prop         | Size  | Use it for                                                  |
| ------------ | ----- | ----------------------------------------------------------- |
| `size="lg"`  | 15 px | A paragraph to read: help, a description under a page title |
| `size="md"`  | 13 px | The interface's text: the default, nothing to pick          |
| `size="sm"`  | 12 px | Secondary text beside something: a second line, a caption   |
| `size="xs"`  | 11 px | Meta, not a sentence: a time, a count, a hint               |
| `size="2xs"` | 10 px | Inside a tag or a badge, on a chart's axis                  |
| `eyebrow`    | 10 px | A capital label over a block                                |
| `mono`       | —     | An id, a version, numbers in a column                       |

The rule: `md` unless there is a reason; one step down is secondary, two is
meta; `2xs` only in a small shape or on a chart; `lg` only for a paragraph.

Small steps are told apart by colour, not by the pixel. `tone="muted"` greys
what is secondary, `tone="strong"` brightens what must stand out, `strong`
makes a word bold. Smaller text is usually `muted`.

| Prop            | Colour        | Use it for                                              |
| --------------- | ------------- | ------------------------------------------------------- |
| `tone="strong"` | the brightest | A name, a number that must be seen                      |
| (default)       | the place's   | Everything else: it takes the colour of where it stands |
| `tone="muted"`  | grey          | Meta, a hint, what is secondary                         |

<!-- live: type-text -->

```vue
<CText tag="p" size="lg">Object lock keeps every version for 30 days.</CText>
<CText tone="strong">ceph-node-04</CText>
<CText size="xs" tone="muted">Updated 4 min ago</CText>
<CText eyebrow>Capacity by tier</CText>
<CText mono>req-7b4e2f9a-3c1d</CText>
```

`CText` is a `span`; `tag="p"` makes it a paragraph, `tag="div"` a block.
A paragraph to read keeps to about 70 characters a line: the layout sets
the width.

## Links

A link is a `CButton`:

- `variant="link" color="primary"` is a link in a sentence, in the link colour.
- `variant="link"` is a quiet grey action beside other content: "Show
  details", "View all".

Both take the size of the text they sit in.

## Code

An inline id or a version: `CText mono`. A command or a file: `CCodeBlock`.
A keyboard shortcut: `CKbd`.
