import type { SelectEntry } from '../../src';

/** Cities to keep data in, grouped, one without capacity. */
export const CITIES: SelectEntry[] = [
  {
    type: 'group',
    key: 'europe',
    label: 'Europe',
    children: [
      { value: 'frankfurt', label: 'Frankfurt', description: 'Germany' },
      { value: 'london', label: 'London', description: 'United Kingdom' },
      { value: 'stockholm', label: 'Stockholm', description: 'Sweden' },
    ],
  },
  {
    type: 'group',
    key: 'americas',
    label: 'Americas',
    children: [
      { value: 'new-york', label: 'New York', description: 'United States' },
      {
        value: 'sao-paulo',
        label: 'São Paulo',
        description: 'No capacity',
        disabled: true,
      },
    ],
  },
];

/** Teammates, by name and role. */
export const PEOPLE: SelectEntry[] = [
  { value: 'anna', label: 'Anna Schmidt', description: 'Platform' },
  { value: 'ben', label: 'Ben Carter', description: 'Support' },
  { value: 'chloe', label: 'Chloé Martin', description: 'Platform' },
  { value: 'david', label: 'David Kim', description: 'Security' },
  { value: 'elena', label: 'Elena Rossi', description: 'Support' },
];
