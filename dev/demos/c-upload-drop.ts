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
    'Three components, as the design system splits them: `CUploadDrop` is the zone (click, [[enter]] or drop, all on one file input), `CUploadList` lays out the files, `CUploadItem` is one file and the only one with state. The kit sends nothing: the zone hands over the files it took, the app uploads them and sets each item’s `status`. A form that already has its files uses the list without the zone.',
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
        'The whole flow, with any files: `multiple` takes several at once and whole folders dragged in, each file with its path (`photos/2026/a.jpg`) for an object key. Each taken file becomes an item: uploading with a live bar and Cancel, then Uploaded or failed with Retry. Deleting a stored file keeps its row, busy, until the server agrees.',
      items: [],
      live: { component: UploadBucket, source: uploadBucketSource },
    },
    {
      title: 'Choosing a folder',
      description:
        '`directory`: a click opens the folder chooser instead of the file chooser, and every file in the folder comes with its path. A drop takes files and folders alike. As Ant’s and naive’s `directory`.',
      items: [],
      live: { component: UploadFolder, source: uploadFolderSource },
    },
    {
      title: 'Only some files',
      description:
        '`accept` and `maxSize` are checked on a drop as on a pick (the browser checks neither on a drop), and the reason a file was turned down goes to `v-model:error`, bound to the field.',
      items: [],
      live: { component: UploadImages, source: uploadImagesSource },
    },
    {
      title: 'One item per status',
      description:
        'An item has one of six statuses, and its buttons follow: remove while not uploaded, cancel while uploading, retry and delete on error, delete when stored. A button that does not apply is not drawn. Success and error both keep the bar full, so the outcome stays. `href` makes the name a link to the stored file.',
      items: [],
      live: { component: UploadStatuses, source: uploadStatusesSource },
    },
    {
      title: 'Zone states',
      description:
        'Hover and a file dragged over are one look. In error the border turns red; disabled takes neither a click nor a drop.',
      items: [],
      live: { component: UploadZones, source: uploadZonesSource },
    },
  ],
};
