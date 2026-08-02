import { CameraScanner, decodeImageFile } from "./scanner";

export function renderScanView(container: HTMLElement): void {
  container.innerHTML = `
    <section class="scan">
      <label for="qr-file-input">Upload a QR code image</label>
      <input id="qr-file-input" data-testid="qr-file-input" type="file" accept="image/*" />

      <div class="camera-controls">
        <button id="camera-start" data-testid="camera-start" type="button">Start camera</button>
        <button id="camera-stop" data-testid="camera-stop" type="button" hidden>Stop camera</button>
      </div>
      <video id="camera-preview" data-testid="camera-preview" autoplay playsinline muted hidden></video>

      <p id="scan-error" data-testid="scan-error" role="alert" hidden>Could not read a QR code from that image.</p>
      <pre id="scan-result" data-testid="scan-result"></pre>
    </section>
  `;

  const fileInput = container.querySelector<HTMLInputElement>("#qr-file-input")!;
  const startBtn = container.querySelector<HTMLButtonElement>("#camera-start")!;
  const stopBtn = container.querySelector<HTMLButtonElement>("#camera-stop")!;
  const video = container.querySelector<HTMLVideoElement>("#camera-preview")!;
  const errorEl = container.querySelector<HTMLParagraphElement>("#scan-error")!;
  const resultEl = container.querySelector<HTMLPreElement>("#scan-result")!;

  function showResult(text: string): void {
    errorEl.hidden = true;
    resultEl.textContent = text;
  }

  function showError(): void {
    errorEl.hidden = false;
    resultEl.textContent = "";
  }

  fileInput.addEventListener("change", async () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    const decoded = await decodeImageFile(file);
    if (decoded) {
      showResult(decoded);
    } else {
      showError();
    }
  });

  const camera = new CameraScanner(video, (text) => {
    showResult(text);
    video.hidden = true;
    startBtn.hidden = false;
    stopBtn.hidden = true;
  });

  startBtn.addEventListener("click", async () => {
    video.hidden = false;
    startBtn.hidden = true;
    stopBtn.hidden = false;
    try {
      await camera.start();
    } catch {
      showError();
      video.hidden = true;
      startBtn.hidden = false;
      stopBtn.hidden = true;
    }
  });

  stopBtn.addEventListener("click", () => {
    camera.stop();
    video.hidden = true;
    startBtn.hidden = false;
    stopBtn.hidden = true;
  });
}
