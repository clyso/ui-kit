import type {
  SelectEntry,
  SelectGroup,
  SelectOption,
} from '../../types/select';

// A list of options and groups, as a select takes it.

export function isGroup(entry: SelectEntry): entry is SelectGroup {
  return entry.type === 'group';
}

/** Every option, the groups' ones in their place. */
export function optionsOf(entries: SelectEntry[]): SelectOption[] {
  return entries.flatMap((entry) =>
    isGroup(entry) ? entry.children : [entry],
  );
}

/** The option's label or description holds the typed text; any does while it is empty. */
export function matchesSearch(option: SelectOption, search: string): boolean {
  const text = search.trim().toLowerCase();

  return (
    text === '' ||
    option.label.toLowerCase().includes(text) ||
    (option.description?.toLowerCase().includes(text) ?? false)
  );
}

/** The options that match the typed text, a group left out once none of it does. */
export function filterEntries(
  entries: SelectEntry[],
  search: string,
): SelectEntry[] {
  return entries.flatMap((entry): SelectEntry[] => {
    if (!isGroup(entry)) {
      return matchesSearch(entry, search) ? [entry] : [];
    }

    const children = entry.children.filter((option) =>
      matchesSearch(option, search),
    );

    return children.length > 0 ? [{ ...entry, children }] : [];
  });
}

/** An option's element id in the list `listId`, for `aria-activedescendant`. */
export function optionIdOf(listId: string, option: SelectOption): string {
  return `${listId}-${typeof option.value}-${encodeURIComponent(option.value)}`;
}
