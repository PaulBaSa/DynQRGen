import { renderQrCode, resolveTemplate } from "./qr";
import { deleteTemplate, listTemplates, saveTemplate } from "./templates";

const DEFAULT_TEMPLATE = `{"event":"checkin","timestamp":"{timestamp}"}`;

export function renderGenerator(container: HTMLElement): void {
  container.innerHTML = `
    <section class="generator-view">
      <label for="template">Template (use <code>{timestamp}</code> for a live timestamp)</label>
      <textarea id="template" data-testid="template-input" rows="4">${DEFAULT_TEMPLATE}</textarea>

      <button id="generate-btn" data-testid="generate-btn" type="button">Generate</button>

      <canvas id="qr-canvas" data-testid="qr-canvas"></canvas>
      <pre id="qr-payload" data-testid="qr-payload"></pre>

      <div class="saved-templates">
        <h2>Saved templates</h2>
        <div class="save-template-form">
          <input id="template-name" data-testid="template-name-input" type="text" placeholder="Template name" />
          <button id="save-template-btn" data-testid="save-template-btn" type="button">Save template</button>
        </div>
        <p id="template-save-error" data-testid="template-save-error" role="alert" hidden></p>
        <ul id="saved-template-list" data-testid="saved-template-list"></ul>
      </div>
    </section>
  `;

  const templateInput = container.querySelector<HTMLTextAreaElement>("#template")!;
  const generateBtn = container.querySelector<HTMLButtonElement>("#generate-btn")!;
  const canvas = container.querySelector<HTMLCanvasElement>("#qr-canvas")!;
  const payloadEl = container.querySelector<HTMLPreElement>("#qr-payload")!;
  const nameInput = container.querySelector<HTMLInputElement>("#template-name")!;
  const saveBtn = container.querySelector<HTMLButtonElement>("#save-template-btn")!;
  const saveErrorEl = container.querySelector<HTMLParagraphElement>("#template-save-error")!;
  const listEl = container.querySelector<HTMLUListElement>("#saved-template-list")!;

  function renderList(): void {
    const templates = listTemplates();
    listEl.innerHTML = templates
      .map(
        (t) => `
          <li data-testid="saved-template-item" data-name="${t.name}">
            <span>${t.name}</span>
            <button type="button" data-testid="load-template-btn" data-id="${t.id}">Load</button>
            <button type="button" data-testid="delete-template-btn" data-id="${t.id}">Delete</button>
          </li>
        `,
      )
      .join("");

    listEl.querySelectorAll<HTMLButtonElement>("[data-testid='load-template-btn']").forEach((btn) => {
      btn.addEventListener("click", () => {
        const found = templates.find((t) => t.id === btn.dataset.id);
        if (found) templateInput.value = found.template;
      });
    });

    listEl.querySelectorAll<HTMLButtonElement>("[data-testid='delete-template-btn']").forEach((btn) => {
      btn.addEventListener("click", () => {
        deleteTemplate(btn.dataset.id!);
        renderList();
      });
    });
  }

  generateBtn.addEventListener("click", async () => {
    const payload = resolveTemplate(templateInput.value);
    payloadEl.textContent = payload;
    await renderQrCode(canvas, payload);
  });

  saveBtn.addEventListener("click", () => {
    try {
      saveTemplate(nameInput.value, templateInput.value);
      saveErrorEl.hidden = true;
      nameInput.value = "";
      renderList();
    } catch (error) {
      saveErrorEl.hidden = false;
      saveErrorEl.textContent = error instanceof Error ? error.message : "Could not save template.";
    }
  });

  renderList();
}
