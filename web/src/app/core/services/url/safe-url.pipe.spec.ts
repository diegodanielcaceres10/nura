import { describe, expect, it } from 'vitest';
import { getSafeUrl } from './safe-url.pipe';

describe('getSafeUrl', () => {
  it('allows expected HTTPS hosts and GitHub Pages', () => {
    expect(getSafeUrl('https://github.com/diegodanielcaceres10/nura')).toBe('https://github.com/diegodanielcaceres10/nura');
    expect(getSafeUrl('https://diegodanielcaceres10.github.io/nura/')).toBe('https://diegodanielcaceres10.github.io/nura/');
    expect(getSafeUrl('https://luma-e16.pages.dev/')).toBe('https://luma-e16.pages.dev/');
  });

  it('rejects unsafe protocols and unapproved hosts', () => {
    expect(getSafeUrl('javascript:alert(1)')).toBeNull();
    expect(getSafeUrl('http://example.com/file')).toBeNull();
    expect(getSafeUrl('https://example.com/file')).toBeNull();
  });

  it('allows only valid mailto addresses', () => {
    expect(getSafeUrl('mailto:user@example.com')).toBe('mailto:user@example.com');
    expect(getSafeUrl('mailto:not-an-email')).toBeNull();
  });
});
