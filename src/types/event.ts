export type Event = {
  id: string;
  company: string;
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  locationName: string;
  latitude: number | null;
  longitude: number | null;
  source: string;
  organizerName?: string;
  sourceUrl?: string;
  logoUrl?: string;
  logoKey?: 'roblox' | 'samsung' | 'jane-street' | 'databricks' | 'stripe';
  tags?: string[];
  industries?: string[];
  majors?: string[];
  maxCapacity?: number;
  initialHeadcount?: number;
  isVirtual: boolean;
};

export function hasValidCoordinates(event: Event): event is Event & {
  latitude: number;
  longitude: number;
} {
  return (
    !event.isVirtual &&
    typeof event.latitude === 'number' &&
    typeof event.longitude === 'number' &&
    Number.isFinite(event.latitude) &&
    Number.isFinite(event.longitude)
  );
}
