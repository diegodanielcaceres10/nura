import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SEMVER_PATTERN = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?$/;

function parseSemVer(version) {
  const match = SEMVER_PATTERN.exec(version);
  if (!match) {
    throw new Error(`Invalid SemVer version: ${version}`);
  }

  const prerelease = match[4]?.split('.') ?? [];
  if (prerelease.some((identifier) => /^\d+$/.test(identifier) && identifier.length > 1 && identifier.startsWith('0'))) {
    throw new Error(`Invalid numeric prerelease identifier in SemVer version: ${version}`);
  }

  return {
    core: [BigInt(match[1]), BigInt(match[2]), BigInt(match[3])],
    prerelease,
  };
}

function comparePrerelease(left, right) {
  if (left.length === 0) return right.length === 0 ? 0 : 1;
  if (right.length === 0) return -1;

  const sharedLength = Math.min(left.length, right.length);
  for (let index = 0; index < sharedLength; index += 1) {
    const leftIdentifier = left[index];
    const rightIdentifier = right[index];
    const leftNumeric = /^\d+$/.test(leftIdentifier);
    const rightNumeric = /^\d+$/.test(rightIdentifier);

    if (leftNumeric && rightNumeric) {
      const difference = BigInt(leftIdentifier) - BigInt(rightIdentifier);
      if (difference < 0n) return -1;
      if (difference > 0n) return 1;
    } else if (leftNumeric !== rightNumeric) {
      return leftNumeric ? -1 : 1;
    } else if (leftIdentifier !== rightIdentifier) {
      return leftIdentifier < rightIdentifier ? -1 : 1;
    }
  }

  return Math.sign(left.length - right.length);
}

export function compareSemVer(leftVersion, rightVersion) {
  const left = parseSemVer(leftVersion);
  const right = parseSemVer(rightVersion);

  for (let index = 0; index < left.core.length; index += 1) {
    if (left.core[index] !== right.core[index]) {
      return left.core[index] < right.core[index] ? -1 : 1;
    }
  }

  return comparePrerelease(left.prerelease, right.prerelease);
}

function checkPullRequestVersion() {
  const baseVersion = process.env.PR_BASE_VERSION;
  if (!baseVersion) {
    throw new Error('PR_BASE_VERSION must contain the base branch package version.');
  }

  const packageJsonPath = new URL('../package.json', import.meta.url);
  const currentVersion = JSON.parse(readFileSync(packageJsonPath, 'utf8')).version;
  if (compareSemVer(currentVersion, baseVersion) <= 0) {
    throw new Error(`web/package.json version ${currentVersion} must be greater than base version ${baseVersion}.`);
  }

  console.log(`SemVer increment verified: ${baseVersion} -> ${currentVersion}`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  checkPullRequestVersion();
}
