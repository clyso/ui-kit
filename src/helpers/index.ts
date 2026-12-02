export { default as LocalStorageHelper } from './LocalStorageHelper';
export { formatBytes } from './bytes';
export { detectPlatform, parseShortcut } from './keys';
export type { KeyFace, KeyPlatform } from './keys';
// The new components' defaults, to wrap or to start a translation from.
export {
  defaultFormat,
  localeFormat,
  percentText,
} from '../components/charts/scale';
export { CHART_LABELS } from '../components/charts/labels';
export { changesInEnglish, foldInEnglish } from '../components/CDiffView/diff';
export { shortcutsInEnglish } from '../components/CShortcutOverlay/labels';
export { copyText } from './clipboard';
export { relativeTime, utcStamp } from './time';
export { initialsOf } from './initials';
export { themeScript } from './themeScript';
