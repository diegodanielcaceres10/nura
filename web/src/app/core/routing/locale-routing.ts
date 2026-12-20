import { CanMatchFn, RedirectFunction, UrlSegment } from '@angular/router';
import { LocaleService, SUPPORTED_LOCALES } from '../services/locale/locale.service';

const supportedLocales = new Set<string>(SUPPORTED_LOCALES);

export const supportedLocaleCanMatch: CanMatchFn = (_, segments) => {
  const locale = segments[0]?.path.toLowerCase();
  return !!locale && supportedLocales.has(locale);
};

export const redirectToStartupLocale: RedirectFunction = ({ url }) => {
  const segments = url.map((segment: UrlSegment) => segment.path);
  const pathLocale = segments[0]?.toLowerCase();

  // A supported locale means the rest of the path matched no route: go to that locale's home, not to a deeper unmatched URL.
  if (pathLocale && supportedLocales.has(pathLocale)) {
    return `/${pathLocale}`;
  }

  return `/${[LocaleService.resolveStartupLocale(), ...segments].join('/')}`;
};
