# Web

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 21.1.4.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

End-to-end tests use [Cypress](https://www.cypress.io/) and live in `cypress/e2e`. They cover locale routing, the language menu, header navigation, the projects section, project and case-study pages, the Home content in every language and the absence of horizontal scrolling.

```bash
npm run e2e        # starts the app on port 4001 and runs every spec headless
npm run cy:open    # interactive runner; start the app first with npm run start:local
```

- **Selectors:** specs select elements by `data-cy` attributes through the `byCy` helper in `cypress/support/helpers.ts`, so restyling a component does not break them. Add a `data-cy` hook to a template instead of selecting by CSS class.
- **Hydration:** the development server sends server-rendered pages, and a click made before Angular finishes hydrating is lost. `cypress/support/e2e.ts` makes every `cy.visit` wait until no element has an `ngh` attribute, so specs can interact as soon as it resolves.
- **Analytics:** Google Analytics loads only after the visitor accepts it in the consent banner. `cypress/support/e2e.ts` starts every visit with the choice already rejected, so the banner does not cover the page, and blocks the Google analytics hosts. E2E runs never send hits to the real property.
- **CI:** the **Web Pull Request CI** workflow runs the suite on every pull request to `main` or `development`, in parallel with lint and unit tests, and the deploy workflow runs it again before publishing. A failed run uploads its screenshots and videos as the `cypress-artifacts` artifact. To block merging on it, mark **End-to-end tests** as a required status check in the branch protection rules.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.

## Development environment (Render)

Render hosts the development site from the `development` branch, as defined in `.render/render.yaml`. Production stays on GitHub Pages.

- **Deploy:** the **Web Deploy Render** workflow runs on every push to `development` that changes `web/` or `.render/`. It runs lint, unit tests, the Cypress end-to-end suite and the build, and only then asks Render to publish that commit. Render's own auto-deploy is turned off.
- **Build:** the Angular `development` configuration: unoptimized, with source maps and published at the site root. The site sends `X-Robots-Tag: noindex`.
- **Result:** the workflow only confirms that Render received the request. Check the deploy itself in the Render dashboard.

One-time setup:

1. Create the `development` branch and push it.
2. In Render, choose **New** > **Blueprint**, connect this repository, select the `development` branch and set **Blueprint Path** to `.render/render.yaml`.
3. In the new service, open **Settings** > **Deploy Hook** and copy the URL.
4. In GitHub, open **Settings** > **Environments**, create `development` and add the secret `RENDER_LANDING_DEPLOY_HOOK_URL` with that URL.

## Roll back a GitHub Pages deployment

GitHub Pages is deployed from `main`. To restore a previously deployed version, create a rollback pull request that reverts the commit or commits responsible for the regression. Do not force-push or manually redeploy an older commit: the manual deployment workflow only accepts `main` and builds the current contents of that branch.

1. In GitHub Actions, identify the failed deployment and the last known-good commit.
2. Start a rollback branch from the latest `main` and revert the offending commit. For a merge commit, use GitHub's **Revert** action or revert it with `git revert -m 1`.
3. Keep the package version increasing relative to the current `main` version, as required by the pull request check. After reverting, set `web/package.json` and `web/package-lock.json` to the next greater SemVer version. For example, from the repository root, if the current `main` version is `1.0.0`:

   ```powershell
   Set-Location web
   npm version 1.0.1 --no-git-tag-version
   ```

   Replace `1.0.1` with a version greater than the current version on `main`.

4. Open a pull request and wait for its checks and repository review requirements before merging. The normal `push` to `main` workflow rebuilds the reverted application; approve the deployment if the `github-pages` environment requires it.
5. In GitHub Actions and the `github-pages` environment, verify that the new deployment succeeded; then smoke-test the live site and the affected route.

If the revert conflicts, resolve the conflicts in the rollback branch and verify that the intended regression is removed before opening the pull request. This procedure restores application code through a new audited deployment; it does not restore an old GitHub Pages artifact.

## Versioning and releases

`web/package.json` is the source of truth for the web app version. Keep its version synchronized with the root package entry in `web/package-lock.json`. The pull request CI requires each pull request into `main` to propose a valid SemVer greater than the version on `main`. Pull requests into `development` are not checked.

Record notable user-facing changes under `[Unreleased]` in [CHANGELOG.md](./CHANGELOG.md). When preparing a release, move those entries under a `X.Y.Z` heading with the release date and ensure that the package manifests use the same version.

Create release tags only for a version already merged to `main`, after its deployment succeeds. Use an annotated `vX.Y.Z` tag on that exact commit so the tag, changelog heading, and package version agree:

```bash
git tag -a vX.Y.Z -m "Release vX.Y.Z"
git push origin vX.Y.Z
```

Do not tag a pull request branch or create a release tag before the matching version is on `main`.
