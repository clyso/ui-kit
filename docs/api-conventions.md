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
| The current value | `v-model` |
| The chosen item of a list | `v-model:selectedKey` |
| Rows ticked with a checkbox | `checkable`, `v-model:checkedKeys`; a table's `v-model:checkedRowKeys` |
| Rows open | `v-model:expandedKeys`; a table's `v-model:expandedRowKeys` |
| Typing hides what does not match | `filterable` |
| Typing finds without hiding (a terminal's output) | `searchable` |
| The typed text | `v-model:search` |
| Your own matching | `filterMethod` |
| A filter's control shown; the category chosen | `showFilter`; `v-model:filter` |
| Text of an empty state; of a filter that matches nothing | `emptyText`; `noMatchText`, `noMatchDescription` |
| A line under a title | `description` |
| A small line at the foot | `note` |
| The element rendered | `tag` |
| How many lines show before the text is cut | `lineClamp` |
| The key of an item | `Key`: a string or a number |

Three names mean one thing each, but not what they mean elsewhere:

- `size` is the component's size on the scale (`sm`, `md`, `lg`), except a
  file's `size` in `CUploadItem`, which is bytes, as `File.size` is.
- `danger` on `CModal`, `CDialog` and `CPopconfirm` is behaviour (an alert
  dialog, Cancel focused), not a colour; a destructive button is
  `color="error"`.
- `title` is a heading's text: a step's, an anchor's, a card's, a dialog's.
  A list item's text is `label`.

## Item fields

A group is `{ key, label, children }`; an item has `key` and `label`, a step
and an anchor `title`. A tree row's text at its end is `suffix`.

## Events

`update:<model>` for each `v-model`, `select` when an item is chosen,
`clear`, `remove`, `confirm` and `cancel`, `load-more` when the end of a list
is near (a log loading older lines emits `load-older`: it adds them at the
top).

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
