import { logout } from "./auth";
import { renderQrCode, resolveTemplate } from "./qr";

const DEFAULT_TEMPLATE = `{"event":"checkin","timestamp":"{timestamp}"}`;

export function renderGenerator(container: HTMLElement, onLogout: () => void): void {
  container.innerHTML = `
    <main class="generator">
      <header>
        <h1>DynQRGen</h1>
        <button id="logout-btn" data-testid="logout-btn" type="button">Log out</button>
      </header>

      <label for="template">Template (use <code>{timestamp}</code> for a live timestamp)</label>
      <textarea id="template" data-testid="template-input" rows="4">${DEFAULT_TEMPLATE}</textarea>

      <button id="generate-btn" data-testid="generate-btn" type="button">Generate</button>

      <canvas id="qr-canvas" data-testid="qr-canvas"></canvas>
      <pre id="qr-payload" data-testid="qr-payload"></pre>
    </main>
  `;

  const templateInput = container.querySelector<HTMLTextAreaElement>("#template")!;
  const generateBtn = container.querySelector<HTMLButtonElement>("#generate-btn")!;
  const logoutBtn = container.querySelector<HTMLButtonElement>("#logout-btn")!;
  const canvas = container.querySelector<HTMLCanvasElement>("#qr-canvas")!;
  const payloadEl = container.querySelector<HTMLPreElement>("#qr-payload")!;

  generateBtn.addEventListener("click", async () => {
    const payload = resolveTemplate(templateInput.value);
    payloadEl.textContent = payload;
    await renderQrCode(canvas, payload);
  });

  logoutBtn.addEventListener("click", () => {
    logout();
    onLogout();
  });
}
