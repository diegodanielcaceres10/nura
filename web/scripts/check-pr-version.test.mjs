import assert from 'node:assert/strict';
import { test } from 'node:test';
import { compareSemVer } from './check-pr-version.mjs';

test('compares major, minor, and patch versions', () => {
  assert.equal(compareSemVer('2.0.0', '1.9.9'), 1);
  assert.equal(compareSemVer('1.3.0', '1.2.9'), 1);
  assert.equal(compareSemVer('1.2.3', '1.2.4'), -1);
});

test('applies SemVer prerelease ordering', () => {
  assert.equal(compareSemVer('1.0.0', '1.0.0-rc.1'), 1);
  assert.equal(compareSemVer('1.0.0-rc.2', '1.0.0-rc.1'), 1);
  assert.equal(compareSemVer('1.0.0-alpha', '1.0.0-alpha.1'), -1);
});

test('ignores build metadata when comparing precedence', () => {
  assert.equal(compareSemVer('1.2.3+build.2', '1.2.3+build.1'), 0);
});

test('rejects malformed versions and numeric prerelease identifiers with leading zeroes', () => {
  assert.throws(() => compareSemVer('01.2.3', '1.2.3'), /Invalid SemVer/);
  assert.throws(() => compareSemVer('1.2.3-rc.01', '1.2.3-rc.1'), /Invalid numeric prerelease/);
});
