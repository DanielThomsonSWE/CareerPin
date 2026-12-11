export type TagColor = { backgroundColor: string; color: string };

export const TAG_COLORS: Record<string, TagColor> = {
  Food: { backgroundColor: '#FFF0D6', color: '#A65D00' },
  'QR Code': { backgroundColor: '#E9E1FF', color: '#6546A6' },
  Recruiter: { backgroundColor: '#DCEEFF', color: '#1E5C96' },
  Swag: { backgroundColor: '#FFE1EC', color: '#A33865' },
  Hiring: { backgroundColor: '#FFF0D6', color: '#9A5B00' },
  Networking: { backgroundColor: '#DDF6F2', color: '#16736B' },
  Conference: { backgroundColor: '#EEE5FF', color: '#6844A3' },
  Hackathon: { backgroundColor: '#FFE3DF', color: '#B44335' },
  Guidance: { backgroundColor: '#E4F3E6', color: '#347044' },
  Virtual: { backgroundColor: '#E5E9FF', color: '#4E5BA6' },
  'In-person': { backgroundColor: '#DDF6F2', color: '#16736B' },
  'Employer Info': { backgroundColor: '#F7EED3', color: '#80651B' },
  default: { backgroundColor: '#E7F1EA', color: '#2D6A4F' },
};

export function getTagColors(tag: string): TagColor {
  return TAG_COLORS[tag] ?? TAG_COLORS.default;
}
