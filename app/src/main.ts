import { isLoggedIn, logout } from "./auth";
import { renderGenerator } from "./generator";
import { renderLogin } from "./login";
import { renderScanView } from "./scan-view";
import "./style.css";

const app = document.querySelector<HTMLDivElement>("#app")!;

type View = "generate" | "scan";
let activeView: View = "generate";

function render(): void {
  if (!isLoggedIn()) {
    renderLogin(app, render);
    return;
  }
  renderAuthenticatedShell();
}

function renderAuthenticatedShell(): void {
  app.innerHTML = `
    <main class="app-shell">
      <header>
        <h1>DynQRGen</h1>
        <button id="logout-btn" data-testid="logout-btn" type="button">Log out</button>
      </header>
      <nav class="tabs">
        <button id="nav-generate" data-testid="nav-generate" type="button">Generate</button>
        <button id="nav-scan" data-testid="nav-scan" type="button">Scan</button>
      </nav>
      <div id="view-content"></div>
    </main>
  `;

  const logoutBtn = app.querySelector<HTMLButtonElement>("#logout-btn")!;
  const navGenerate = app.querySelector<HTMLButtonElement>("#nav-generate")!;
  const navScan = app.querySelector<HTMLButtonElement>("#nav-scan")!;
  const content = app.querySelector<HTMLDivElement>("#view-content")!;

  function renderActiveView(): void {
    navGenerate.classList.toggle("active", activeView === "generate");
    navScan.classList.toggle("active", activeView === "scan");
    if (activeView === "generate") {
      renderGenerator(content);
    } else {
      renderScanView(content);
    }
  }

  logoutBtn.addEventListener("click", () => {
    logout();
    activeView = "generate";
    render();
  });

  navGenerate.addEventListener("click", () => {
    activeView = "generate";
    renderActiveView();
  });

  navScan.addEventListener("click", () => {
    activeView = "scan";
    renderActiveView();
  });

  renderActiveView();
}

render();
