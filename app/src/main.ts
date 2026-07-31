import { isLoggedIn } from "./auth";
import { renderGenerator } from "./generator";
import { renderLogin } from "./login";
import "./style.css";

const app = document.querySelector<HTMLDivElement>("#app")!;

function render(): void {
  if (isLoggedIn()) {
    renderGenerator(app, render);
  } else {
    renderLogin(app, render);
  }
}

render();
