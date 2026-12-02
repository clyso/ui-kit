/** The foot's count in English: "1 shortcut", "17 shortcuts". */
export const shortcutsInEnglish = (count: number): string =>
  count === 1 ? '1 shortcut' : `${count} shortcuts`;
