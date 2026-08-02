# DQR-5 — Scan a QR code with the device camera

**Type:** Story
**Component:** Scanner

## Description
As a user, I want to point my device camera at a QR code and have it scanned live, so that I don't have to take and upload a photo separately.

Clicking "Start camera" requests `getUserMedia`, shows a live preview, and continuously scans frames via `jsQR` until a code is found (auto-stops on success) or I click "Stop camera".

## Acceptance Criteria
- [ ] Given I click "Start camera" and grant permission, then a live video preview is shown and "Stop camera" replaces "Start camera".
- [ ] Given the camera is active and a QR code comes into view, then the decoded text is shown and the camera stops automatically.
- [ ] Given the camera is active, when I click "Stop camera", then the preview stops and "Start camera" is shown again.
- [ ] Given camera permission is denied or unavailable, when I click "Start camera", then a visible error is shown instead of a silent failure.

## Relevant selectors
`data-testid="camera-start"`, `data-testid="camera-stop"`, `data-testid="camera-preview"`, `data-testid="scan-result"`, `data-testid="scan-error"`.

## Notes for automation
Playwright can launch Chromium with `--use-fake-device-for-media-stream` and `--use-fake-ui-for-media-stream` (via `launchOptions.args` in the project config) to grant camera permission automatically and feed a synthetic video device — real coverage here needs that setup rather than a real webcam. This is inherently harder to test reliably in CI than the upload path (DQR-4); consider whether it's worth full automation vs. documenting it as a manual/exploratory test case.

## Automated
- [ ] **Not yet automated.**
