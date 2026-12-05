/** Keeps illustrative dashboard records in one readable place shared by the preview and exported brief. These are not backend requirements. */
export const dashboardSampleContent = {
  metrics: [
    {
      label: 'Total revenue',
      value: '$24,580',
      change: '+12.8%',
      bars: [25, 38, 29, 48, 42, 58, 53, 70, 65, 84],
    },
    {
      label: 'Active projects',
      value: '24',
      change: '+4 projects',
      bars: [35, 47, 34, 50, 44, 65, 56, 70, 75, 85],
    },
    {
      label: 'Team members',
      value: '18',
      change: '+3 this month',
      bars: [24, 36, 32, 45, 43, 63, 58, 74, 65, 90],
    },
    {
      label: 'Completion rate',
      value: '92.4%',
      change: '+6.2%',
      bars: [30, 32, 48, 42, 56, 60, 55, 74, 80, 87],
    },
  ],
  projects: [
    {
      initials: 'B',
      name: 'Brand refresh',
      detail: 'Identity & strategy',
      tone: 'purple',
      status: 'In progress',
      progress: 72,
      members: ['JS', 'AM', '+2'],
    },
    {
      initials: 'W',
      name: 'Website redesign',
      detail: 'Design & development',
      tone: 'blue',
      status: 'In progress',
      progress: 48,
      members: ['LC', 'NK', '+1'],
    },
    {
      initials: 'M',
      name: 'Mobile experience',
      detail: 'Product design',
      tone: 'orange',
      status: 'Review',
      progress: 90,
      members: ['AM', 'JS'],
    },
  ],
};
