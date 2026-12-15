/**
 * The display components' words, a section each.
 */
export const display = {
  avatarGroup: {
    /**
     * Read out on the `+N` avatar that stands for the people not shown:
     * how many, then their names ("3 more: Anna, Ben, Chloe").
     */
    more: (count: number, names: string[]): string =>
      `${count} more: ${names.join(', ')}`,
  },
  persona: {
    /** Read out after a bot's name, so it is never taken for a person. */
    bot: 'bot',
  },
  booleanIndicator: {
    /** Shown for `true`. */
    yes: 'Yes',
    /** Shown for `false`. */
    no: 'No',
    /** Shown when the value is not known (not loaded, does not apply). */
    unknown: 'Unknown',
  },
  descriptionList: {
    /**
     * Read out in place of the dash that stands for an empty value: in a
     * description list, an empty read-only key-value field, a table's
     * empty cell.
     */
    noValue: 'No value',
  },
  helpTip: {
    /** The name of the round "?" button that opens a help panel, and of the panel. */
    label: 'Help',
  },
  tree: {
    /** The title of the empty result shown when a tree has no rows. */
    empty: 'Nothing here',
  },
  codeBlock: {
    /** The button on a block of code that puts the code on the clipboard. */
    copy: 'Copy',
  },
  diffView: {
    /** The count of changes in the strip above a diff ("3 changes"). */
    changes: (count: number): string =>
      count === 1 ? '1 change' : `${count} changes`,
    /** The row that stands for a folded stretch of unchanged lines; pressing it opens them ("12 unchanged lines"). */
    fold: (count: number): string =>
      count === 1 ? '1 unchanged line' : `${count} unchanged lines`,
    /** The title shown in place of the lines when the two texts are the same. */
    empty: 'No changes',
    /**
     * The title shown when the texts differ only in their line breaks
     * (CRLF or LF, a newline at the end), which the lines do not show.
     */
    breaks: 'Only the line breaks differ',
    /** Read out before a removed line, followed by a colon. */
    removed: 'Removed',
    /** Read out before an added line, followed by a colon. */
    added: 'Added',
  },
  player: {
    /** The player's name, read out, when it has no `aria-label`. */
    label: 'Recording',
    /** The button that starts the recording. */
    play: 'Play',
    /** The same button while the recording plays. */
    pause: 'Pause',
    /** The same button at the end: it starts the recording again from the start. */
    replay: 'Replay',
    /** The button that jumps to the start. */
    start: 'Go to start',
    /** The button that jumps to the end. */
    end: 'Go to end',
    /** The button that jumps back by `seconds` ("Back 10 seconds"). */
    back: (seconds: number): string =>
      `Back ${seconds} ${seconds === 1 ? 'second' : 'seconds'}`,
    /** The button that jumps forward by `seconds` ("Forward 10 seconds"). */
    forward: (seconds: number): string =>
      `Forward ${seconds} ${seconds === 1 ? 'second' : 'seconds'}`,
    /** The timeline's name, read out. */
    seek: 'Seek',
    /**
     * A time in words, read out on the timeline, from its whole hours,
     * minutes and seconds ("1 minute 5 seconds").
     */
    time: (hours: number, minutes: number, seconds: number): string => {
      const part = (count: number, word: string) =>
        `${count} ${word}${count === 1 ? '' : 's'}`;

      return [
        hours > 0 ? part(hours, 'hour') : '',
        hours > 0 || minutes > 0 ? part(minutes, 'minute') : '',
        part(seconds, 'second'),
      ]
        .filter(Boolean)
        .join(' ');
    },
    /** The timeline's value, read out: "12 seconds of 30 seconds". */
    position: (current: string, total: string): string =>
      `${current} of ${total}`,
    /** The speed button's name, read out before its value, and the speed menu's name. */
    speed: 'Playback speed',
    /** A speed, on the speed button and in its menu ("1.5×"). */
    rate: (rate: number): string => `${rate}×`,
  },
};
