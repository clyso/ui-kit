/**
 * The data components' words, a section each: the table, its column
 * picker, the terminal, the log viewer.
 */
export const data = {
  dataTable: {
    /** The header checkbox's name, read out: it selects every row shown. */
    selectAll: 'Select all rows',
    /** A row's checkbox, read out, from the row's name. */
    selectRow: (name: string) => `Select ${name}`,
    /** A closed row's chevron, read out, from the row's name: opens the row's details under it. */
    openRow: (name: string) => `Open ${name}`,
    /** An open row's chevron, read out, from the row's name: folds the row's details. */
    closeRow: (name: string) => `Close ${name}`,
    /** The chevron column's heading, read out only: the column whose buttons open rows. */
    expandColumn: 'Open',
    /** A column's resize handle, read out, from the column's heading: drags or keys set the column's width. */
    resizeColumn: (label: string) => `Resize ${label}`,
    /** The title of the table's error state, when the rows could not be read; the cause goes under it. */
    errorTitle: 'Couldn’t load the rows',
    /** The title of the table's empty state, when there are no rows at all. */
    empty: 'Nothing here yet',
    /** The title shown when a search or filters leave no row. */
    noMatch: 'Nothing matches the filters',
    /** The line under `noMatch`: what to do to see rows again. */
    noMatchDescription: 'Change the search or the filters to see more.',
  },
  columnPicker: {
    /** The button over a table that shows and hides its columns, and the heading of its menu. */
    label: 'Columns',
    /** The menu's last item (the panel's foot when the columns can be dragged): shows the columns as the app first set them, in their first order. */
    reset: 'Reset',
    /** A column's button that moves it one place up the list, read out, from the column's heading. */
    moveUp: (label: string) => `Move ${label} up`,
    /** A column's button that moves it one place down the list, read out, from the column's heading. */
    moveDown: (label: string) => `Move ${label} down`,
    /** Read out after a column was moved: "Owner, position 2 of 5". */
    moved: (label: string, position: number, total: number) =>
      `${label}, position ${position} of ${total}`,
  },
  terminal: {
    /** The terminal's name, read out, when it has no title. */
    label: 'Terminal',
    /** The name of the field the user types commands in, read out. */
    inputLabel: 'Terminal input',
    /** The name of the downloaded file, before `.txt`, when the terminal has no title. */
    fileName: 'terminal',
    /** The search button in the bar, and the search field's placeholder and name. */
    search: 'Search the output',
    /** The search's button to the previous match. */
    previous: 'Previous match',
    /** The search's button to the next match. */
    next: 'Next match',
    /** The button that closes the search. */
    closeSearch: 'Close the search',
    /** Beside the search field, where the match is among them: "3 of 12". */
    matches: (current: number, total: number) => `${current} of ${total}`,
    /** Beside the search field when the search found nothing. */
    noMatches: 'No matches',
    /** The bar's button that copies the whole output. */
    copy: 'Copy the output',
    /** The bar's button that saves the output as a text file. */
    download: 'Download the output',
    /** The bar's button that clears the screen. */
    clear: 'Clear',
    /** The button back to the newest output, shown once the user scrolled up. */
    latest: 'Latest',
    /**
     * How to leave a terminal that keeps Tab (a shell, completion): read
     * out with its input, and shown as keys while the keyboard is in it.
     */
    leave: 'Esc, then Tab, leaves the terminal',
  },
  logViewer: {
    /** The log's name, read out. */
    label: 'Log',
    /** In the head while lines load, and while older lines are fetched. */
    loading: 'Loading…',
    /** The count of lines in the head: "12,448 lines". */
    count: (total: number) =>
      `${total.toLocaleString('en')} ${total === 1 ? 'line' : 'lines'}`,
    /** The count while the filter or the search hides lines: "3 of 12,448 lines". */
    countFiltered: (shown: number, total: number) =>
      `${shown.toLocaleString('en')} of ${total.toLocaleString('en')} ${total === 1 ? 'line' : 'lines'}`,
    /** The level filter's name, read out. */
    levelFilter: 'Log level',
    /** The level filter's option for every line. */
    all: 'all',
    /** The name of the `debug` level: the filter's option and a line's level. */
    debug: 'debug',
    /** The name of the `info` level: the filter's option and a line's level. */
    info: 'info',
    /** The name of the `warn` level: the filter's option and a line's level. */
    warn: 'warn',
    /** The name of the `error` level: the filter's option and a line's level. */
    error: 'error',
    /** The search field's placeholder and name. */
    search: 'Search the log',
    /** Beside the dot while the view follows the newest line. */
    tailing: 'tailing',
    /** The button back to the newest line. */
    latest: 'Latest',
    /** The empty state's title when the filter or the search leaves no line. */
    noMatch: 'No lines match.',
    /** The empty state's title when there are no lines. */
    empty: 'No lines yet.',
  },
};
