/**
 * The pickers components' words, a section each.
 */
export const pickers = {
  tagInput: {
    /** Accessible name of a tag's × button: "Remove staging". */
    remove: (tag: string) => `Remove ${tag}`,
    /** What a screen reader hears when a tag is taken out: "Removed staging". */
    removed: (tag: string) => `Removed ${tag}`,
    /** The message under the field when the typed tag is in the list already. */
    duplicate: (tag: string) => `“${tag}” is already in the list.`,
  },

  keyValueInput: {
    /** The heading over the keys, and the start of each key's accessible name. */
    key: 'Key',
    /** The heading over the values, and the start of each value's accessible name. */
    value: 'Value',
    /** The button under the rows that adds a row. */
    add: 'Add',
    /** What a screen reader says for the dash an empty read-only field shows. */
    noValue: 'No value',
    /** Accessible name of a row's key input; `index` counts from 0: "Key 2". */
    keyName: (index: number) => `Key ${index + 1}`,
    /** Accessible name of a row's value input; `index` counts from 0: "Value 2". */
    valueName: (index: number) => `Value ${index + 1}`,
    /**
     * Accessible name of a row's × button, by its key, or by its number
     * (`index` from 0) while it has none: "Remove env", "Remove row 3".
     */
    remove: (key: string, index: number) =>
      `Remove ${key || `row ${index + 1}`}`,
    /** The message under a row with a value and no key. */
    required: 'Enter a key.',
    /** The message under each row whose key another row has too. */
    duplicate: (key: string) => `“${key}” is in another row too.`,
    /** The message under a row whose key is not of the form the field takes. */
    pattern: (key: string) => `“${key}” is not a valid key.`,
    /**
     * In the add button's place once the rows reach the most allowed:
     * "10 of 10", or "12 of 10" when the rows came in over it.
     */
    limit: (count: number, max: number) => `${count} of ${max}`,
  },

  dateTimePicker: {
    /** The panel head's left arrow on the days. */
    previousMonth: 'Previous month',
    /** The panel head's right arrow on the days. */
    nextMonth: 'Next month',
    /** The left arrow on the page of months. */
    previousYear: 'Previous year',
    /** The right arrow on the page of months. */
    nextYear: 'Next year',
    /** The left arrow on the page of years, which shows 12 at a time. */
    previousYears: 'Previous 12 years',
    /** The right arrow on the page of years. */
    nextYears: 'Next 12 years',
    /** Read before the month's name in the head, which opens the page of months. */
    chooseMonth: 'Choose month',
    /** Read before the year in the head, which opens the page of years. */
    chooseYear: 'Choose year',
    /** The title of the page of years, which goes back to the days. */
    backToDays: 'Back to days',
    /** The foot's button that picks today, or this minute. */
    now: 'Now',
    /** The foot's button that sets a value that takes two picks. */
    confirm: 'Confirm',
    /** Accessible name of the panel. */
    dialog: 'Choose a date',
    /** Accessible name of the panel when it picks a time only. */
    timeDialog: 'Choose a time',
    /**
     * Heading of the time list, and the note by a range's times, when times
     * are in UTC: names the time zone.
     */
    time: 'UTC',
    /** The same heading and note when times are in the browser's own zone. */
    timeLocal: 'Time',
    /** A range field's first half, shown while it is empty. */
    startDate: 'Start date',
    /** A range field's second half, shown while it is empty. */
    endDate: 'End date',
    /** The foot of a range while its start is picked. */
    pickStart: 'Pick a start date',
    /** The foot of a range while its end is picked. */
    pickEnd: 'Pick an end date',
    /** Before a range's start time in the foot. */
    from: 'From',
    /** Before a range's end time in the foot. */
    to: 'To',
    /** Accessible name of a range's start time field. */
    startTime: 'Start time',
    /** Accessible name of a range's end time field. */
    endTime: 'End time',
    /** The foot of a picked range: how many days it holds, both ends counted. */
    days: (count: number) => (count === 1 ? '1 day' : `${count} days`),
    /**
     * The field's message for typed text it does not take: not a date, or a
     * day that cannot be picked.
     */
    invalid: 'Not a date this field takes.',
  },

  uploadDrop: {
    /** The line in the drop zone that takes one file. */
    text: 'Drag and drop your file here',
    /** The line in the drop zone that takes several files. */
    textMany: 'Drag and drop your files or folders here',
    /** The line in the drop zone whose click chooses a folder. */
    textFolder: 'Drag and drop a folder here, or click to choose one',
    /** The line while a file is dragged over a zone that takes one file. */
    drop: 'Drop your file here',
    /** The line while files are dragged over a zone that takes several. */
    dropMany: 'Drop your files or folders here',
    /** In the zone's small line, the largest file taken: "max 256 KiB". */
    maxSize: (size: string) => `max ${size}`,
    /** A file turned down: not of a type the zone takes. */
    rejectType: (path: string) => `“${path}” is not an accepted type.`,
    /** A file turned down: larger than the zone takes ("256 KiB"). */
    rejectSize: (path: string, size: string) =>
      `“${path}” is larger than ${size}.`,
    /** Files turned down: the list has no room left. */
    rejectFull: 'No more files can be added.',
    /** A file turned down: past the number of files the list has room for. */
    rejectTooMany: (path: string) => `“${path}” is one file too many.`,
    /** A second file turned down where the zone takes one. */
    rejectOnlyOne: 'Only one file can be added.',
    /** First line of a long list of files turned down: how many there are. */
    rejectedCount: (count: number) => `${count} files were not added:`,
    /** Last line of that list: how many more reasons it leaves out. */
    rejectedMore: (count: number) => `and ${count} more.`,
  },

  uploadItem: {
    /** The status text of a file waiting for its turn to upload. */
    pending: 'Pending',
    /** The status text of a stored file. */
    success: 'Uploaded',
    /** The status text of a failed file, where no message says why. */
    error: 'Upload failed',
    /** The status text while a stored file is being deleted. */
    deleting: 'Deleting',
    /** Accessible name of the button on a file not uploaded yet. */
    remove: (name: string) => `Remove ${name}`,
    /** Accessible name of the button on an uploaded file. */
    delete: (name: string) => `Delete ${name}`,
    /** Accessible name of the button that stops an upload. */
    cancel: (name: string) => `Cancel upload of ${name}`,
    /** Accessible name of the button that uploads a failed file again. */
    retry: (name: string) => `Retry ${name}`,
    /** Accessible name of the busy button while the file is deleted. */
    removing: (name: string) => `Deleting ${name}`,
    /** The question before a stored file is deleted. */
    confirmDelete: (name: string) => `Delete ${name}?`,
    /** The confirm button of that question. */
    confirmDeleteOk: 'Delete',
  },
};
