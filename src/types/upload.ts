/**
 * The state of an upload item: one of six values, never a combination. It
 * decides the item's buttons: Retry only on `error`, Cancel only while
 * `uploading`, and Remove or Delete in the other states. `deleting` keeps
 * the row, marked as busy, until the server confirms.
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

/** A file that the drop zone refused, and the reason. */
export interface UploadRejection {
  /** The file as the browser passed it. */
  file: File;
  /**
   * Why the file was refused. `type`: its type is not in `accept`. `size`:
   * it is larger than `maxSize`. `count`: it goes beyond `maxCount`, or it
   * is a second file while `multiple` is off.
   */
  reason: 'type' | 'size' | 'count';
  /**
   * The place of the file inside a dropped folder (`certs/eu/ca.pem`), or
   * just its name.
   */
  path: string;
}

/**
 * The texts of an upload item, set through its `labels`. Each one replaces
 * the text from the current language.
 */
export interface UploadItemLabels {
  /** The status text of a file that waits for its turn. */
  pending: string;
  /** The status text of a stored file. */
  success: string;
  /** The status text of a failed file, where no `message` says why. */
  error: string;
  /** The status text while a stored file is being deleted. */
  deleting: string;
  /**
   * The name that screen readers announce for the button on a file that is not
   * uploaded yet.
   */
  remove: (name: string) => string;
  /**
   * The name that screen readers announce for the button on an uploaded file.
   */
  delete: (name: string) => string;
  /**
   * The name that screen readers announce for the button that stops an upload.
   */
  cancel: (name: string) => string;
  /**
   * The name that screen readers announce for the button that uploads a
   * failed file again.
   */
  retry: (name: string) => string;
  /**
   * The name that screen readers announce for the busy button while the
   * file is being deleted.
   */
  removing: (name: string) => string;
  /** The question before a stored file is deleted. */
  confirmDelete: (name: string) => string;
  /** The confirm button of that question. */
  confirmDeleteOk: string;
  /** The cancel button of that question. */
  confirmDeleteCancel: string;
}
