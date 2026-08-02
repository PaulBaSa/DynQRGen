# DQR-4 — Scan a QR code from an uploaded image

**Type:** Story
**Component:** Scanner

## Description
As a user, I want to upload an image file containing a QR code and have its contents decoded and displayed, so that I can read back QR codes without a camera.

Decoding happens client-side via `jsQR` against the uploaded image's pixel data — no server round-trip.

## Acceptance Criteria
- [ ] Given I upload an image containing a valid QR code, when the file is processed, then the decoded text is shown exactly as encoded.
- [ ] Given I upload an image with no QR code (or an unreadable one), when the file is processed, then a visible error message is shown instead of a result.
- [ ] Given a previous scan result or error is shown, when I upload a new file, then the previous result/error is cleared and replaced.

## Relevant selectors
`data-testid="qr-file-input"`, `data-testid="scan-result"`, `data-testid="scan-error"`.

## Notes for automation
A fixture QR image (generated from a known payload, e.g. via the app's own Generate tab or the `qrcode` package) should be committed under `tests/fixtures/` so the upload path can be tested deterministically — no external files needed at runtime.

## Automated
- [ ] **Not yet automated.**
