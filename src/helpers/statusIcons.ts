import type { IconName } from '../icons/registry';
import type { ToastStatus } from '../types/toast';

/**
 * The icon of each status, the same in an alert, a toast, a result and a
 * notification. A component with more types spreads it and adds its own.
 */
export const STATUS_ICONS: Record<ToastStatus, IconName> = {
  info: 'info',
  success: 'check-circle',
  warning: 'warning',
  error: 'x-circle',
};
