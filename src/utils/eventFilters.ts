export type TimeWindow = '' | '1d' | '2d' | '1w' | '2w' | '10d' | '30d' | 'pastYear';

export const AVAILABLE_TAGS = ['Food', 'QR Code', 'Recruiter', 'Swag', 'Hiring', 'Networking', 'Conference', 'Hackathon', 'Guidance', 'Virtual', 'In-person', 'Employer Info'];

export const TIME_OPTIONS: { value: TimeWindow; label: string }[] = [
  { value: '', label: 'All upcoming' },
  { value: '1d', label: 'Next 1 day' },
  { value: '2d', label: 'Next 2 days' },
  { value: '1w', label: 'Next 1 week' },
  { value: '2w', label: 'Next 2 weeks' },
  { value: '10d', label: 'Next 10 days' },
  { value: '30d', label: 'Next 30 days' },
  { value: 'pastYear', label: 'Past year' },
];

export const TIME_WINDOWS: Record<Exclude<TimeWindow, ''>, number> = {
  '1d': 24 * 60 * 60 * 1000,
  '2d': 2 * 24 * 60 * 60 * 1000,
  '1w': 7 * 24 * 60 * 60 * 1000,
  '2w': 14 * 24 * 60 * 60 * 1000,
  '10d': 10 * 24 * 60 * 60 * 1000,
  '30d': 30 * 24 * 60 * 60 * 1000,
  pastYear: 365 * 24 * 60 * 60 * 1000,
};
