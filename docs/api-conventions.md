# API conventions

One idea has one name in every component. Writing a component of your own on
top of the kit, use the same names.

## Props

| Idea | Name |
|---|---|
| Open or closed | `show`, `v-model:show` |
| Wait before it shows, before it hides | `showDelay`, `hideDelay` |
| How far, 0 to 100 | `percentage` |
| A colour by what it means: `neutral`, `primary`, `info`, `success`, `warning`, `error` | `color` |
| How a button looks: `solid`, `outline`, `soft`, `ghost`, `link` | `variant` |
| The state of a process: a step, a file | `status` |
| Which kind of thing it is, the HTML type of a button or a field included | `type` |
| The emphasis of text: `default`, `strong`, `muted` (`CText`) | `tone` |
| Text shown on screen | `label` |
| A name only a screen reader reads | `aria-label` |
| A built-in text shown on screen | `…Text`: `emptyText`, `confirmText` |
| A built-in name only a screen reader reads | `…Label`: `closeLabel`, `clearLabel` |
| What a list shows: pages, tabs, steps, links | `items` |
| What a picker offers | `options` |
| Records: rows, nodes, readings | `data` |
| A chart's series: a line chart's lines; the names of a grouped bar's values | `series` |
| The time of each reading, in ms, for a time axis | `timestamps` |
| The period a time axis is zoomed into, `[from, to]` | `v-model:zoom` |
| Charts that share one cursor: the same name on each | `group` |
| The current value | `v-model` |
| The chosen item of a list | `v-model:selectedKey` |
| Rows ticked with a checkbox | `checkable`, `v-model:checkedKeys`; a table's `v-model:checkedRowKeys` |
| A box that is its row's own: a folder ticked alone, its contents left as they are | `checkStrictly` |
| Rows open | `v-model:expandedKeys`; a table's `v-model:expandedRowKeys` |
| Items put in another order by dragging (Element, Naive, Ant `draggable`) | `draggable` |
| Only the rows in sight drawn, for thousands of them | `virtualScroll` |
| Typing hides what does not match | `filterable` |
| Typing finds without hiding (a terminal's output) | `searchable` |
| The typed text | `v-model:search` |
| Your own matching | `filterMethod` |
| A filter's control shown; the category chosen | `showFilter`; `v-model:filter` |
| Text of an empty state; of a filter that matches nothing | `emptyText`; `noMatchText`, `noMatchDescription` |
| A line under a title | `description` |
| A small line at the foot | `note` |
| Which way the items go: `horizontal`, `vertical` (a stack's items, a splitter's panels) | `direction` |
| A panel's size, in pixels or percent; its bounds | `v-model:size`; `min`, `max` |
| A panel that folds to nothing and opens again | `collapsible` |
| The element rendered | `tag` |
| How many lines show before the text is cut | `lineClamp` |
| The key of an item | `Key`: a string or a number |

Five names mean one thing each, but not what they mean elsewhere:

- `size` is the component's size on the scale (`sm`, `md`, `lg`), except a
  file's `size` in `CUploadItem`, which is bytes, as `File.size` is.
- `danger` on `CModal`, `CDialog` and `CPopconfirm` is behaviour (an alert
  dialog, Cancel focused), not a colour; a destructive button is `solid` or
  `outline` with `color="error"` (on `soft` and `ghost`, `error` is a
  failure's colour: a Retry in an error alert).
- `title` is a heading's text: a step's, an anchor's, a card's, a dialog's.
  A list item's text is `label`.
- `steps` on `CProgress` is a number, the segments its bar is cut into
  (Ant `Progress`); a list of steps is `items`.
- `group` on `CLineChart` is a string, the name of the charts sharing one
  cursor; a group of items is `{ key, label, children }`.

## Item fields

A group is `{ key, label, children }`; an item has `key` and `label`, a step
and an anchor `title`. A tree row's text at its end is `suffix`.

## Events

`update:<model>` for each `v-model`, `select` when an item is chosen,
`clear`, `remove`, `confirm` and `cancel`, `load-more` when the end of a list
is near (a log loading older lines emits `load-older`: it adds them at the
top). A bar dragged between panels emits `resize-start`, `resize` and
`resize-end`, a panel folded or opened `collapse` (Element Plus `Splitter`).

## Slots

| Place | Name |
|---|---|
| The top of a block, the bottom of a block | `#header`, `#footer` |
| A block's buttons, in its text (an alert, a result, a page header) | `#actions` |
| The end of a heading's line | `#extra` |
| Before and after the value in a field; at a row's end | `#prefix`, `#suffix` |
| A title or a label with markup | `#title`, `#label` |
| An overlay's content with markup | `#content` |
| An empty state, one that matches nothing | `#empty`, `#no-match` |
