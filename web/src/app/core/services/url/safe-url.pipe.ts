import { Pipe, PipeTransform } from '@angular/core';

const ALLOWED_HOSTS = new Set([
  'github.com',
  'www.linkedin.com',
  'linkedin.com',
  'npmjs.com',
  'www.npmjs.com',
]);

export function getSafeUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  const normalized = value.trim();

  if (normalized.startsWith('mailto:')) {
    const address = normalized.slice('mailto:'.length).trim();
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address) ? `mailto:${address}` : null;
  }

  try {
    const url = new URL(normalized);
    if (url.protocol !== 'https:') return null;

    const host = url.hostname.toLowerCase();
    if (!ALLOWED_HOSTS.has(host) && !host.endsWith('.github.io') && !host.endsWith('.pages.dev')) {
      return null;
    }

    return normalized;
  } catch {
    return null;
  }
}

@Pipe({
  name: 'safeUrl',
  standalone: true,
})
export class SafeUrlPipe implements PipeTransform {
  transform(value: string | null | undefined): string | null {
    return getSafeUrl(value);
  }
}
