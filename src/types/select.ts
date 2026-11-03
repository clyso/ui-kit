/** What a `CSelect` option stands for in its `v-model`: an id, a name, a number. */
export type SelectValue = string | number;

/** One value to pick. */
export interface SelectOption {
  /** Left out: every entry without a `type` is an option. */
  type?: 'option';
  /** What `v-model` carries; unique within the select. */
  value: SelectValue;
  /** The value's name, as shown in the list and in the field. The filter and typing match it. */
  label: string;
  /** Muted text at the end of the row: where `eu-central-1` is, why an option is off. The filter matches it too. */
  description?: string;
  /** Shown but not picked; the arrow keys pass over it. */
  disabled?: boolean;
}

/** Options under a heading. */
export interface SelectGroup {
  /** Marks a group. */
  type: 'group';
  /** Unique within the select. */
  key: string;
  /** The heading, also the group's accessible name. */
  label: string;
  /** The group's options. */
  children: SelectOption[];
}

/** One entry of a select's `options`. */
export type SelectEntry = SelectOption | SelectGroup;
