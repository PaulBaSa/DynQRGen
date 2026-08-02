# DQR-3 — Save, load, and delete templates

**Type:** Story
**Component:** Generator

## Description
As a user, I want to save my current template under a name, reload it later, and delete ones I no longer need, so that I don't have to retype common templates. Saved templates persist in `localStorage` across sessions (not just the current tab session, unlike login).

## Acceptance Criteria
- [ ] Given text in the template box and a name, when I click "Save template", then it appears in the saved templates list.
- [ ] Given I try to save with an empty name, when I click "Save template", then an inline error is shown and nothing is saved.
- [ ] Given a template name that already exists, when I try to save another template with that name, then an inline error is shown and the existing one is not overwritten.
- [ ] Given a saved template, when I click "Load", then the template textarea is populated with that saved template's text.
- [ ] Given a saved template, when I click "Delete", then it's removed from the list immediately.
- [ ] Given saved templates exist, when I reload the page, then they're still listed (persisted, not session-only).

## Relevant selectors
`data-testid="template-name-input"`, `data-testid="save-template-btn"`, `data-testid="template-save-error"`, `data-testid="saved-template-list"`, `data-testid="saved-template-item"` (has `data-name`), `data-testid="load-template-btn"` / `data-testid="delete-template-btn"` (each has `data-id`).

## Automated
- [ ] **Not yet automated.**
