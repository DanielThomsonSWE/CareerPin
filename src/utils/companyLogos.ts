import { Image, type ImageSourcePropType } from 'react-native';

import { Event } from '../types/event';

const LOCAL_LOGOS: Record<NonNullable<Event['logoKey']>, ImageSourcePropType> = {
  databricks: require('../../assets/company-logos/databricks.png'),
  roblox: require('../../assets/company-logos/roblox.png'),
  samsung: require('../../assets/company-logos/samsung.png'),
  'jane-street': require('../../assets/company-logos/jane-street.png'),
  stripe: require('../../assets/company-logos/stripe.png'),
};

export function getCompanyLogo(event: Event): ImageSourcePropType | undefined {
  if (event.logoUrl) return { uri: event.logoUrl };
  return event.logoKey ? LOCAL_LOGOS[event.logoKey] : undefined;
}

export function getCompanyLogoUri(event: Event): string | undefined {
  const source = getCompanyLogo(event) as any;
  if (!source) return undefined;
  if (typeof source === 'string') return source;
  if (source.uri) return source.uri;
  if (typeof Image.resolveAssetSource === 'function') return Image.resolveAssetSource(source)?.uri;
  return undefined;
}
