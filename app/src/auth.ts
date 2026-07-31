// Demo-only credentials for this portfolio project — never do this in a real app.
const DEMO_USERNAME = "admin";
const DEMO_PASSWORD = "admin123";
const SESSION_KEY = "dynqrgen_session";

export function attemptLogin(username: string, password: string): boolean {
  const ok = username === DEMO_USERNAME && password === DEMO_PASSWORD;
  if (ok) {
    sessionStorage.setItem(SESSION_KEY, "1");
  }
  return ok;
}

export function isLoggedIn(): boolean {
  return sessionStorage.getItem(SESSION_KEY) === "1";
}

export function logout(): void {
  sessionStorage.removeItem(SESSION_KEY);
}
