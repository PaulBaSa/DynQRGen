# DynQRGen — Dynamic QR Generator

A small full-stack demo built to practice and showcase test automation skills: **Playwright (TypeScript)**, **GitHub Actions CI/CD**, **GitHub Pages deployment**, and **TestRail** result reporting.

## What it does

A single-page app with:
- A login screen (hardcoded demo credentials — `admin` / `admin123` — this is a QA practice project, not a real auth system).
- A QR code generator that accepts a text/JSON template and resolves `{placeholder}` tokens at generate time — e.g. `{"event":"checkin","timestamp":"{timestamp}"}` becomes a QR code (and visible payload text) with the current timestamp filled in. Clicking **Generate** again re-resolves the placeholder and updates the QR code.

## Why this project

Built while preparing for a QA SDET role requiring hands-on Playwright, TestRail, and automated testing experience. It's intentionally small so the testing/CI/CD setup — not the app itself — is the focus:

| Requirement | Where it shows up |
|---|---|
| Playwright test design | `tests/login.spec.ts`, `tests/qr-generation.spec.ts` |
| GitHub Actions CI/CD | `.github/workflows/ci.yml`, `.github/workflows/deploy-pages.yml` |
| TestRail integration | `scripts/report-to-testrail.ts` |
| Real, reusable app | QR generator with dynamic placeholder resolution |

## Project structure

```
DynQRGen/
  app/            # Vite + TypeScript app (login + QR generator)
  tests/          # Playwright test suite + config
  scripts/        # TestRail reporting script
  .github/workflows/
```

## Running locally

```bash
npm install
npx playwright install --with-deps chromium

npm run dev        # start the app at http://localhost:5173
npm test           # build, preview, and run the Playwright suite
npm run test:headed
```

Login with `admin` / `admin123`.

## Test cases

| ID | Spec | What it checks |
|---|---|---|
| C1 | `login.spec.ts` | Valid login succeeds and shows the generator |
| C2 | `login.spec.ts` | Invalid login shows an error and stays on the login screen |
| C3 | `login.spec.ts` | Session persists across a page reload |
| C4 | `qr-generation.spec.ts` | Static JSON (no placeholder) generates a QR matching the input exactly |
| C5 | `qr-generation.spec.ts` | `{timestamp}` resolves to a valid, parseable timestamp |
| C6 | `qr-generation.spec.ts` | Clicking Generate again produces an updated timestamp |

Test titles embed these ids (`[C1] ...`) so `scripts/report-to-testrail.ts` can map Playwright results back to TestRail test cases.

## CI/CD

- **`ci.yml`** — on every push/PR: installs dependencies, runs the Playwright suite against a local preview build, uploads the HTML report as a workflow artifact. On pushes to `main`, it also reports results to TestRail.
- **`deploy-pages.yml`** — on push to `main`: builds the app (with the `/DynQRGen/` base path GitHub Pages needs) and deploys it via `actions/deploy-pages`.

## TestRail integration

To enable TestRail reporting:
1. In your TestRail instance, create a project and a suite containing test cases `C1`–`C6` matching the table above.
2. Add these repo secrets: `TESTRAIL_URL` (e.g. `https://yourinstance.testrail.io`), `TESTRAIL_USERNAME`, `TESTRAIL_API_KEY`. Optionally set `TESTRAIL_PROJECT_ID` / `TESTRAIL_SUITE_ID` if not using the defaults in `scripts/report-to-testrail.ts`.
3. On pushes to `main`, CI parses the Playwright JSON report, creates a new TestRail test run, and posts pass/fail results per case.

Run it manually with:
```bash
TESTRAIL_URL=... TESTRAIL_USERNAME=... TESTRAIL_API_KEY=... npm run report:testrail
```

## Live demo

Deployed via GitHub Pages from `main`: `https://<your-username>.github.io/DynQRGen/`
