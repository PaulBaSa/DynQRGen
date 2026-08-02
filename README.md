# DynQRGen — Dynamic QR Generator

A small full-stack demo built to practice and showcase test automation skills: **Playwright (TypeScript)**, **GitHub Actions CI/CD**, **GitHub Pages deployment**, and **TestRail** result reporting.

## What it does

A single-page app with:
- A login screen (hardcoded demo credentials — `admin` / `admin123` — this is a QA practice project, not a real auth system), gating a tabbed Generate/Scan interface.
- **Generate tab** — a QR code generator that accepts a text/JSON template and resolves `{placeholder}` tokens at generate time — e.g. `{"event":"checkin","timestamp":"{timestamp}"}` becomes a QR code (and visible payload text) with the current timestamp filled in. Clicking **Generate** again re-resolves the placeholder and updates the QR code. Templates can be saved under a name, reloaded, and deleted (persisted in `localStorage`).
- **Scan tab** — a QR code reader, decoding client-side via `jsQR` from either an uploaded image or a live camera feed (start/stop controls, auto-stops on a successful decode).

## Why this project

Built while preparing for a QA SDET role requiring hands-on Playwright, TestRail, and automated testing experience. It's intentionally small so the testing/CI/CD setup — not the app itself — is the focus:

| Requirement | Where it shows up |
|---|---|
| Playwright test design | `tests/login.spec.ts`, `tests/qr-generation.spec.ts` |
| GitHub Actions CI/CD | `.github/workflows/ci.yml`, `.github/workflows/deploy-pages.yml` |
| TestRail integration | `scripts/report-to-testrail.ts` |
| Real, reusable app | QR generator/reader with dynamic placeholder resolution, saved templates, and camera/upload scanning |

Feature requirements are also written up as Jira-style story tickets in [`tickets/`](tickets/), each with acceptance criteria and an "Automated" checkbox tracking Playwright coverage.

## Project structure

```
DynQRGen/
  app/            # Vite + TypeScript app (login, QR generator, QR scanner)
  tests/          # Playwright test suite + config
  tickets/        # Story tickets used as test-planning reference
  scripts/        # TestRail reporting script
  .github/workflows/
  .mcp.json       # Playwright MCP server, for interactive browser practice via Claude Code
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
| C46 | `login.spec.ts` | Valid login succeeds and shows the generator |
| C47 | `login.spec.ts` | Invalid login shows an error and stays on the login screen |
| C48 | `login.spec.ts` | Session persists across a page reload |
| C49 | `qr-generation.spec.ts` | Static JSON (no placeholder) generates a QR matching the input exactly |
| C50 | `qr-generation.spec.ts` | `{timestamp}` resolves to a valid, parseable timestamp |
| C51 | `qr-generation.spec.ts` | Clicking Generate again produces an updated timestamp |

Test titles embed these ids (`[C46] ...`) so `scripts/report-to-testrail.ts` can map Playwright results back to TestRail test cases. These were created via `npm run setup:testrail` (`scripts/setup-testrail.ts`), a one-off script that provisions the suite/section/cases in TestRail — safe to re-run only against an empty project, since it doesn't check for existing cases.

## CI/CD

- **`ci.yml`** — the merge gate. On every push/PR: installs dependencies, runs the Playwright suite against a local preview build, writes a pass/fail job summary, uploads the HTML report as a workflow artifact. Pure pass/fail, no external side effects — a [ruleset](https://github.com/PaulBaSa/DynQRGen/rules/20147279) requires this check (and a PR) before merging into `master`. The repo also has auto-merge, "Update branch", and delete-branch-on-merge enabled, so a PR just needs the check green to be mergeable with one click.
- **`deploy-pages.yml`** — on push to `master`: builds the app (with the `/DynQRGen/` base path GitHub Pages needs), deploys it via `actions/deploy-pages`, then runs a `smoke-test` job that re-runs the same Playwright suite against the live deployed URL (`PLAYWRIGHT_BASE_URL`) — a release-verification pass distinct from the pre-merge gate. That job also reports results to TestRail, so a TestRail run only ever reflects code that's actually live in production, not just code that merged.

## TestRail integration

To enable TestRail reporting:
1. Copy `.env.example` to `.env` and fill in `TESTRAIL_URL`, `TESTRAIL_USERNAME` (your login email), `TESTRAIL_API_KEY` (from My Settings → API Keys, with API access enabled under Administration → Site Settings → API), and `TESTRAIL_PROJECT_ID`.
2. Run `npm run setup:testrail` once to create the suite/section and test cases `C46`–`C51` matching the table above (case ids are TestRail-assigned; update the `[C#]` tags in `tests/*.spec.ts` if you regenerate them). This script is local-only (gitignored), since it's a one-off provisioning step, not something CI needs to run.
3. In the repo settings, add `TESTRAIL_USERNAME` and `TESTRAIL_API_KEY` as **secrets**, and `TESTRAIL_URL`, `TESTRAIL_PROJECT_ID`, `TESTRAIL_SUITE_ID` as **variables** (non-sensitive, so they don't need to be secrets) — see `.github/workflows/deploy-pages.yml` for the exact mapping.
4. After a successful deploy to `master`, the `smoke-test` job parses the Playwright JSON report, creates a new TestRail test run, and posts pass/fail results per case — verified against production, not just the merged code.

Run it manually with:
```bash
TESTRAIL_URL=... TESTRAIL_USERNAME=... TESTRAIL_API_KEY=... npm run report:testrail
```

## Playwright MCP

`.mcp.json` registers the [`@playwright/mcp`](https://github.com/microsoft/playwright-mcp) server (via `npx`, no separate install needed) as a project-scoped MCP server, so an MCP-aware client can drive a real browser against this app interactively — useful for exploring the app or prototyping a test before writing it in `tests/`.

## Live demo

Deployed via GitHub Pages from `master`: `https://paulbasa.github.io/DynQRGen/`
