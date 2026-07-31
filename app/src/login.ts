import { attemptLogin } from "./auth";

export function renderLogin(container: HTMLElement, onSuccess: () => void): void {
  container.innerHTML = `
    <main class="login">
      <h1>DynQRGen</h1>
      <form id="login-form" novalidate>
        <label for="username">Username</label>
        <input id="username" name="username" type="text" autocomplete="username" />

        <label for="password">Password</label>
        <input id="password" name="password" type="password" autocomplete="current-password" />

        <button type="submit">Log in</button>
        <p id="login-error" data-testid="login-error" role="alert" hidden>Invalid username or password.</p>
      </form>
    </main>
  `;

  const form = container.querySelector<HTMLFormElement>("#login-form")!;
  const usernameInput = container.querySelector<HTMLInputElement>("#username")!;
  const passwordInput = container.querySelector<HTMLInputElement>("#password")!;
  const errorEl = container.querySelector<HTMLParagraphElement>("#login-error")!;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const ok = attemptLogin(usernameInput.value, passwordInput.value);
    if (ok) {
      errorEl.hidden = true;
      onSuccess();
    } else {
      errorEl.hidden = false;
    }
  });
}
