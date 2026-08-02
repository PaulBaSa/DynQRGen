# DQR-2 — Generate a QR code from a template

**Type:** Story
**Component:** Generator

## Description
As a logged-in user, I want to enter a text/JSON template — optionally containing `{timestamp}` — and generate a QR code so that I can encode dynamic, time-sensitive data.

Clicking "Generate" resolves any `{timestamp}` placeholder to the current time (ISO string), renders a QR code, and shows the fully-resolved payload as text so it can be verified without decoding the image.

## Acceptance Criteria
- [ ] Given a static template with no placeholders, when I click Generate, then the resolved payload text matches the input exactly.
- [ ] Given a template containing `{timestamp}`, when I click Generate, then the resolved payload contains a valid, parseable ISO timestamp.
- [ ] Given I've already generated once, when I click Generate again, then the timestamp updates to a new value.
- [ ] The QR code image visibly updates alongside the payload text on each Generate click.

## Relevant selectors
`data-testid="template-input"`, `data-testid="generate-btn"`, `data-testid="qr-canvas"`, `data-testid="qr-payload"`.

## Automated
- [x] **Automated** — `tests/qr-generation.spec.ts`: `[C49]` static template, `[C50]` timestamp placeholder resolves, `[C51]` regenerating updates the timestamp.
