import { CUploadDrop } from '../../src';
import UploadBucket from './live/UploadBucket.vue';
import uploadBucketSource from './live/UploadBucket.vue?raw';
import UploadFolder from './live/UploadFolder.vue';
import uploadFolderSource from './live/UploadFolder.vue?raw';
import UploadImages from './live/UploadImages.vue';
import UploadScene from './live/UploadScene.vue';
import uploadImagesSource from './live/UploadImages.vue?raw';
import UploadStatuses from './live/UploadStatuses.vue';
import uploadStatusesSource from './live/UploadStatuses.vue?raw';
import UploadZones from './live/UploadZones.vue';
import uploadZonesSource from './live/UploadZones.vue?raw';
import type { ComponentDemo } from '../types';

export const cUploadDropDemo: ComponentDemo = {
  name: 'CUploadDrop',
  summary:
    'An upload zone lets the user add files by dropping them on it, or by clicking it (or pressing [[enter]]) to open the file chooser. Three components work together: `CUploadDrop` is the zone, `CUploadList` lays out the files, and `CUploadItem` shows one file with its progress and buttons. The kit does not send anything itself: the zone passes the chosen files in `@select`, your app uploads them and sets the `status` of each item. To show files that are already stored, use the list without the zone.',
  component: CUploadDrop,
  parts: ['CUploadList', 'CUploadItem'],
  // Any file, several at once, folders dragged in: what anyone can try.
  // The zone sits in a field with its list, so a pick shows.
  scene: UploadScene,
  playgroundProps: { multiple: true, maxSize: 52428800, error: '' },
  playgroundModels: ['error'],
  playgroundNames: { error: 'error' },
  playgroundEvents: { select: 'add' },
  playgroundScript: `import { ref } from 'vue';
import { CField, CUploadDrop, CUploadItem, CUploadList } from '@clyso/ui-kit';

const files = ref<{ name: string; size: number }[]>([]);
// Why the last files were turned down, shown by the field.
const error = ref<string>();

// The files taken; start their upload here. A file from a folder comes
// with its path: "photos/2026/a.jpg".
function add(picked: File[], paths: string[]): void {
  files.value.push(
    ...picked.map((file, index) => ({ name: paths[index], size: file.size })),
  );
}`,
  playgroundWrap: '<CField label="Files" :error="error">',
  playgroundAfter: `<CUploadList v-if="files.length">
  <CUploadItem
    v-for="(file, index) in files"
    :key="file.name"
    :name="file.name"
    :size="file.size"
    @remove="files.splice(index, 1)"
  />
</CUploadList>`,
  playgroundStyle: 'width: min(460px, 100%)',
  examples: [
    {
      title: 'Uploading to a bucket',
      description:
        'The whole flow, with any files. With `multiple`, the zone takes several files at once, and also whole folders dragged in; each file comes with its path (`photos/2026/a.jpg`), which can serve as an object key. Each accepted file becomes an item. While it uploads, it shows a live progress bar and a Cancel button; then it shows Uploaded, or an error with a Retry button. When the user deletes a stored file, its row stays, marked as busy, until the server confirms.',
      items: [],
      live: { component: UploadBucket, source: uploadBucketSource },
    },
    {
      title: 'Choosing a folder',
      description:
        'With `directory`, a click opens the folder chooser instead of the file chooser, and every file in the chosen folder comes with its path. A drop still takes both files and folders.',
      items: [],
      live: { component: UploadFolder, source: uploadFolderSource },
    },
    {
      title: 'Limiting the file type and size',
      description:
        '`accept` and `maxSize` are checked both for dropped files and for files chosen in the dialog. The reason why a file was refused goes to `v-model:error`, which is bound to the field’s error.',
      items: [],
      live: { component: UploadImages, source: uploadImagesSource },
    },
    {
      title: 'One item per status',
      description:
        'An item’s `status` has one of six values, and it decides the buttons: Remove before the file is uploaded, Cancel while it uploads, Retry and Delete after an error, and Delete when the file is stored. `href` turns the file name into a link to the stored file.',
      items: [],
      live: { component: UploadStatuses, source: uploadStatusesSource },
    },
    {
      title: 'Zone states',
      description:
        'In a `CField` with an `error`, the zone is marked as invalid; outside a field, use `invalid`. A `disabled` zone takes neither a click nor a drop.',
      items: [],
      live: { component: UploadZones, source: uploadZonesSource },
    },
  ],
};
