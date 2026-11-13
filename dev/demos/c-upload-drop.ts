import { CUploadDrop } from '../../src';
import UploadCertificates from './live/UploadCertificates.vue';
import uploadCertificatesSource from './live/UploadCertificates.vue?raw';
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
  playgroundProps: { accept: '.pem,.crt', maxSize: 262144 },
  playgroundStyle: 'width: min(460px, 100%)',
  examples: [
    {
      title: 'Uploading certificates',
      description:
        'The whole flow. The zone checks `accept`, `maxSize` and the count on a drop as well as on a pick, and says why a file was turned down through `v-model:error`, bound to the field. Each taken file becomes an item: uploading with a live bar and Cancel, then Uploaded or failed with Retry. Deleting a stored file keeps its row, busy, until the server agrees.',
      items: [],
      live: { component: UploadCertificates, source: uploadCertificatesSource },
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
