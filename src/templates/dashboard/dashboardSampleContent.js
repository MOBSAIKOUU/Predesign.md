/** Keeps illustrative dashboard records in one readable place shared by the preview and exported brief. These are not backend requirements. */
export const dashboardSampleContent = {
  metrics: [
    {
      label: 'Metric 1',
      value: '0',
      change: '',
      bars: [25, 38, 29, 48, 42, 58, 53, 70, 65, 84],
    },
    {
      label: 'Metric 2',
      value: '0',
      change: '',
      bars: [35, 47, 34, 50, 44, 65, 56, 70, 75, 85],
    },
    {
      label: 'Metric 3',
      value: '0',
      change: '',
      bars: [24, 36, 32, 45, 43, 63, 58, 74, 65, 90],
    },
    {
      label: 'Metric 4',
      value: '0',
      change: '',
      bars: [30, 32, 48, 42, 56, 60, 55, 74, 80, 87],
    },
  ],
  projects: [
    {
      initials: '1',
      name: 'Item 1',
      detail: '',
      tone: 'purple',
      status: 'In progress',
      progress: 72,
      members: ['A', 'B'],
    },
    {
      initials: '2',
      name: 'Item 2',
      detail: '',
      tone: 'blue',
      status: 'In progress',
      progress: 48,
      members: ['A', 'B'],
    },
    {
      initials: '3',
      name: 'Item 3',
      detail: '',
      tone: 'orange',
      status: 'Review',
      progress: 90,
      members: ['A', 'B'],
    },
  ],
};
