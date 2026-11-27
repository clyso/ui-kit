import type { IconName } from '../icons/registry';
import type { Color } from '../types/color';

/**
 * The icon of each status, the same in an alert, a toast, a result and a
 * notification. A component with more colours spreads it and adds its own.
 */
export const STATUS_ICONS: Record<
  Extract<Color, 'info' | 'success' | 'warning' | 'error'>,
  IconName
> = {
  info: 'info',
  success: 'check-circle',
  warning: 'warning',
  error: 'x-circle',
};
