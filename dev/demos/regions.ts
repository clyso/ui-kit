import type { SelectEntry } from '../../src';

/** The DS's sample regions, grouped, one without capacity. */
export const REGIONS: SelectEntry[] = [
  {
    type: 'group',
    key: 'europe',
    label: 'Europe',
    children: [
      {
        value: 'eu-central-1',
        label: 'eu-central-1',
        description: 'Frankfurt',
      },
      { value: 'eu-west-2', label: 'eu-west-2', description: 'London' },
      { value: 'eu-north-1', label: 'eu-north-1', description: 'Stockholm' },
    ],
  },
  {
    type: 'group',
    key: 'americas',
    label: 'Americas',
    children: [
      { value: 'us-east-1', label: 'us-east-1', description: 'N. Virginia' },
      {
        value: 'sa-east-1',
        label: 'sa-east-1',
        description: 'No capacity',
        disabled: true,
      },
    ],
  },
];
