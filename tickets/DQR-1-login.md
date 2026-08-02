# DQR-1 — User login

**Type:** Story
**Component:** Auth

## Description
As a user, I want to log in with a username and password so that I can access the QR generator and scanner.

This is a demo-only auth flow: credentials are hardcoded (`admin` / `admin123`), and a successful login sets a `sessionStorage` flag that persists for the browser tab/session.

## Acceptance Criteria
- [ ] Given valid credentials, when I submit the login form, then I'm taken to the app (Generate tab visible).
- [ ] Given invalid credentials, when I submit the login form, then an inline error is shown and I stay on the login screen.
- [ ] Given I'm logged in, when I reload the page, then I remain logged in (session persists).
- [ ] Given I'm logged in, when I click "Log out", then I'm returned to the login screen and the session is cleared.

## Relevant selectors
`#username`, `#password`, login submit button (role `button`, name "Log in"), `data-testid="login-error"`, `data-testid="logout-btn"`.

## Automated
- [x] **Automated** — `tests/login.spec.ts`: `[C46]` valid login, `[C47]` invalid login, `[C48]` session persists across reload. (Logout is not yet covered — consider a follow-up case.)
