/**
 * The forms components' words, a section each.
 */
export const forms = {
  form: {
    /**
     * Under a required field left empty. `label` is the field's label;
     * without one, the second sentence.
     */
    required: (label?: string) =>
      label ? `${label} is required.` : 'This field is required.',
    /** Under a text shorter than the rule's minimum, `min` characters. */
    minLength: (min: number) => `At least ${min} characters.`,
    /** Under a text longer than the rule's maximum, `max` characters. */
    maxLength: (max: number) => `At most ${max} characters.`,
    /** Under a list with fewer than `min` items picked. */
    minItems: (min: number) => `Choose at least ${min}.`,
    /** Under a list with more than `max` items picked. */
    maxItems: (max: number) => `Choose at most ${max}.`,
    /** Under a number below the smallest allowed, `min`. */
    minValue: (min: number) => `At least ${min}.`,
    /** Under a number above the largest allowed, `max`. */
    maxValue: (max: number) => `At most ${max}.`,
    /** Under a text that is not in the form the field asks for. */
    pattern: 'Not in the expected format.',
    /** Under a value the app's own check refused, with no message of its own. */
    invalid: 'Not a valid value.',
  },
  input: {
    /** The password field's eye button, read out while the password is hidden. */
    reveal: 'Show password',
    /** The same button, read out while the password is shown. */
    hide: 'Hide password',
  },
  inputNumber: {
    /** The minus button, read out and shown on hover: lowers the number by a step. */
    decrease: 'Decrease',
    /** The plus button, read out and shown on hover: raises the number by a step. */
    increase: 'Increase',
  },
  codeEditor: {
    /**
     * Read out with the code editor: what Tab does in it and how to leave
     * it with the keyboard.
     */
    keysHint:
      'Tab and Shift+Tab indent and outdent. Esc, then Tab, leaves the editor.',
  },
  // `CTreeSelect` says the same: one set of words for both.
  select: {
    /** Title of the empty list when the select has no options at all. */
    noOptions: 'No options',
    /** Title of the empty list when nothing matches the typed `search`. */
    noMatch: (search: string) => `Nothing matches “${search}”`,
    /**
     * In a field of picked values kept to one line: the count of those
     * not shown.
     */
    more: (count: number) => `+${count} more`,
    /** Read out: the × on a picked value, `name`, that takes it out. */
    remove: (name: string) => `Remove ${name}`,
    /** Read out when a picked value, `name`, was taken out. */
    removed: (name: string) => `Removed ${name}`,
  },
  slider: {
    /** Read out after the slider's name: the first thumb of a range. */
    start: 'minimum',
    /** Read out after the slider's name: the second thumb of a range. */
    end: 'maximum',
  },
};
