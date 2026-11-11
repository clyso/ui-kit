/**
 * One of six, never a combination. The item's actions follow from it:
 * retry only on `error`, cancel only while `uploading`, remove or delete on
 * the rest; `deleting` keeps the row, busy, until the server agrees.
 */
export const UPLOAD_STATUSES = [
  'default',
  'pending',
  'uploading',
  'success',
  'error',
  'deleting',
] as const;

export type UploadStatus = (typeof UPLOAD_STATUSES)[number];

/** A file the drop zone turned down, and why. */
export interface UploadRejection {
  /** The file as the browser gave it. */
  file: File;
  /**
   * `type`: not in `accept`. `size`: over `maxSize`. `count`: past
   * `maxCount`, or a second file where `multiple` is off.
   */
  reason: 'type' | 'size' | 'count';
  /** Where it sat in a dropped folder: `certs/eu/ca.pem`; else its name. */
  path: string;
}

/** The texts of an upload item, for another language. */
export interface UploadItemLabels {
  /** The status text of a file waiting for its turn. */
  pending: string;
  /** The status text of a stored file. */
  success: string;
  /** The status text of a failed file, where no `message` says why. */
  error: string;
  /** The status text while a stored file is removed. */
  deleting: string;
  /** Accessible name of the button on a file not uploaded yet. */
  remove: (name: string) => string;
  /** Accessible name of the button on an uploaded file. */
  delete: (name: string) => string;
  /** Accessible name of the button that stops an upload. */
  cancel: (name: string) => string;
  /** Accessible name of the button that uploads a failed file again. */
  retry: (name: string) => string;
  /** Accessible name of the busy button while the file is removed. */
  removing: (name: string) => string;
  /** The question before a stored file is deleted. */
  confirmDelete: (name: string) => string;
  /** The confirm button of that question. */
  confirmDeleteOk: string;
  /** Its cancel button. */
  confirmDeleteCancel: string;
}
