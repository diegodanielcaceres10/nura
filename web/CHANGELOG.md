# Changelog

Notable changes to the web application are recorded here. Entries follow the Keep a Changelog format and use Semantic Versioning.

## [Unreleased]

## [2.1.1] - 2026-12-23

### Fixed

- The consent banner now waits until the language selection has finished.
- A cached translation file from a previous deployment no longer leaves new texts in English.

## [2.1.0] - 2026-12-22

### Added

- Consent banner: Google Analytics loads only after the visitor accepts it.
- Privacy notice page and a footer button to change the consent choice.

### Removed

- The script that recorded consent on the first interaction. Its stored opt-in is deleted.
