/**
 * The general, layout and navigation components' words, a section each.
 */
export const navigation = {
  themePicker: {
    /** The button's name, read out before the theme that is on. */
    label: 'Theme',
    /** The themes, as the menu lists them. */
    light: 'Light',
    dark: 'Dark',
    hc: 'High contrast',
  },
  languagePicker: {
    /** The button's name, read out before the language that is on. */
    label: 'Language',
  },
  copyButton: {
    /** The button's text, and its name when it is an icon alone. */
    label: 'Copy',
  },
  kbd: {
    /**
     * The word between the steps of a shortcut pressed one after the other
     * ("G then D"), shown and read out.
     */
    sequence: 'then',
    /**
     * Keys whose cap is written as a word, as the plate shows them. Keys
     * drawn as symbols (⌘ ⌥ ⇧ ↵ ↑) keep their symbol in every language.
     */
    caps: {
      /** The Escape key. */
      esc: 'Esc',
      /** The Tab key. */
      tab: 'Tab',
      /** The space bar. */
      space: 'Space',
      /** The Page Up key. */
      pageUp: 'PgUp',
      /** The Page Down key. */
      pageDown: 'PgDn',
      /** The Home key. */
      home: 'Home',
      /** The End key. */
      end: 'End',
      /** The Windows key (not on a Mac). */
      win: 'Win',
      /** The Control key (not on a Mac, which shows ⌃). */
      ctrl: 'Ctrl',
      /** The Alt key (not on a Mac, which shows ⌥). */
      alt: 'Alt',
      /** The Shift key (not on a Mac, which shows ⇧). */
      shift: 'Shift',
      /** The key that deletes before the caret (not on a Mac, which shows ⌫). */
      backspace: 'Backspace',
      /** The key that deletes after the caret (not on a Mac, which shows ⌦). */
      delete: 'Del',
    },
    /** What a screen reader says for each key. */
    names: {
      /** The Enter key. */
      enter: 'Enter',
      /** The Escape key. */
      escape: 'Escape',
      /** The Tab key. */
      tab: 'Tab',
      /** The space bar. */
      space: 'Space',
      /** The arrow keys. */
      up: 'Up arrow',
      down: 'Down arrow',
      left: 'Left arrow',
      right: 'Right arrow',
      /** The Page Up key. */
      pageUp: 'Page up',
      /** The Page Down key. */
      pageDown: 'Page down',
      /** The Home key. */
      home: 'Home',
      /** The End key. */
      end: 'End',
      /** The punctuation keys, by their sign: + - = / \ ? , . ; ' ` [ ]. */
      plus: 'Plus',
      minus: 'Minus',
      equals: 'Equals',
      slash: 'Slash',
      backslash: 'Backslash',
      questionMark: 'Question mark',
      comma: 'Comma',
      period: 'Period',
      semicolon: 'Semicolon',
      quote: 'Quote',
      backquote: 'Backquote',
      leftBracket: 'Left bracket',
      rightBracket: 'Right bracket',
      /** A Mac's ⌘ key. */
      command: 'Command',
      /** The Control key, ⌃ on a Mac. */
      control: 'Control',
      /** A Mac's ⌥ key. */
      option: 'Option',
      /** The Shift key, ⇧ on a Mac. */
      shift: 'Shift',
      /** A Mac's ⌫ key, which deletes before the caret. */
      macDelete: 'Delete',
      /** A Mac's ⌦ key, which deletes after the caret. */
      forwardDelete: 'Forward delete',
      /** The Windows key. */
      windows: 'Windows',
      /** The Alt key (not on a Mac). */
      alt: 'Alt',
      /** The key that deletes before the caret (not on a Mac). */
      backspace: 'Backspace',
      /** The key that deletes after the caret (not on a Mac). */
      delete: 'Delete',
    },
  },
  layout: {
    /**
     * The link a keyboard user meets first, which jumps over the top bar
     * and the menu to the page.
     */
    skipLink: 'Skip to content',
  },
  dashboard: {
    /** The title of the empty result shown when a dashboard has no blocks. */
    empty: 'No blocks yet',
    /** A block's name when its card has no title, from its place in reading order: "Block 3". */
    block: (position: number) => `Block ${position}`,
    /** The grip in a block's head while the dashboard is edited, read out, from the block's name. */
    move: (name: string) => `Move ${name}`,
    /** Read out with the grip: the keys that move and resize the block. */
    hint: 'Arrow keys move the block, Shift and arrow keys resize it.',
    /** Read out after a block was moved: "Throughput moved to column 7, row 3". */
    moved: (name: string, column: number, row: number) =>
      `${name} moved to column ${column}, row ${row}`,
    /** Read out after a block was resized: "Throughput resized to 6 columns by 4 rows". */
    resized: (name: string, columns: number, rows: number) =>
      `${name} resized to ${columns} ${columns === 1 ? 'column' : 'columns'} by ${rows} ${rows === 1 ? 'row' : 'rows'}`,
    /** Read out when Esc put a dragged block back where it was. */
    canceled: 'Move canceled',
  },
  splitter: {
    /** The bar between two panels, read out: dragged or moved with the arrow keys, it resizes them. */
    resize: 'Resize panels',
    /** A bar's arrow button that folds the panel beside it. */
    collapse: 'Collapse panel',
    /** The same button while that panel is folded: opens it again. */
    expand: 'Expand panel',
  },
  header: {
    /** Name of the phone's button that opens the menu drawer. */
    menu: 'Open menu',
    /** Name of the phone's ⋮ button that opens the header's other items. */
    more: 'More',
  },
  sidebar: {
    /** Name of the side menu, read out as a navigation landmark. */
    label: 'Main',
    /** The control at the menu's foot that folds it to a rail of icons. */
    collapse: 'Collapse',
    /** The same control while the menu is folded: opens it again. */
    expand: 'Expand',
    /** Name of the drawer's close button on a phone. */
    close: 'Close menu',
  },
  bottomBar: {
    /** Name of the phone's bar of main places, read out as a navigation landmark. */
    label: 'Main places',
  },
  footer: {
    /** Name of the footer's row of links, read out as a navigation landmark. */
    links: 'Footer',
  },
  densityPicker: {
    /** The button's name, read out before the density that is on. */
    label: 'Density',
    /** The densities, as the menu lists them: tight, middle, roomy. */
    compact: 'Compact',
    cozy: 'Cozy',
    comfortable: 'Comfortable',
  },
  anchor: {
    /** Name of the list of the page's sections, read out as a navigation landmark. */
    label: 'On this page',
  },
  breadcrumbs: {
    /** Name of the trail of pages above the title, read out as a navigation landmark. */
    label: 'Breadcrumb',
  },
  pagination: {
    /** Name of the pagination, read out as a navigation landmark. */
    label: 'Pages',
    /** Name of the arrow to the previous page. */
    previous: 'Previous page',
    /** Name of the arrow to the next page. */
    next: 'Next page',
    /** Name of the … before the pages shown, which lists the pages it hides. */
    earlierPages: 'Earlier pages',
    /** Name of the … after the pages shown, which lists the pages it hides. */
    laterPages: 'Later pages',
    /** Name of the list of the pages a … hides. */
    hiddenPages: 'Go to page',
    /** Name of the select of page sizes. */
    pageSizeSelect: 'Rows per page',
    /** A page size as the select lists it: "10 / page". */
    pageSize: (size: string) => `${size} / page`,
    /** Read out at each change: "Page 7 of 24". */
    pageOf: (page: string, count: string) => `Page ${page} of ${count}`,
  },
  steps: {
    /** Read out after a done step's title: "Network, completed". */
    done: 'completed',
    /** Read out after the current step's title when it failed. */
    error: 'failed',
  },
  commandPalette: {
    /** The search field's placeholder; it also names the field and the dialog. */
    placeholder: 'Search',
    /** Heading of the group of rows opened lately, shown while nothing is typed. */
    recent: 'Recent',
    /** Name of a recent row's remove button, read out before the row's name. */
    removeRecent: 'Remove from recent',
    /** The empty list's title when there is nothing to search. */
    empty: 'Nothing here yet',
    /** The empty list's title when nothing matches what was typed. */
    noMatch: (search: string) => `Nothing matches “${search}”`,
    /** The hints at the palette's foot, after their keys: ↑ ↓ move, ↵ open, Esc close. */
    hintMove: 'move',
    hintOpen: 'open',
    hintClose: 'close',
  },
};
