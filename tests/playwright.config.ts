import { defineConfig, devices } from "@playwright/test";

// When PLAYWRIGHT_BASE_URL is set (e.g. the live GitHub Pages URL), tests run
// against that deployed site instead of building and previewing locally.
const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:4173";

export default defineConfig({
  testDir: ".",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [
    ["html", { outputFolder: "../playwright-report", open: "never" }],
    ["json", { outputFile: "../playwright-report/results.json" }],
    ["list"],
  ],
  use: {
    baseURL,
    trace: "on-first-retry",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
  ],
  webServer: process.env.PLAYWRIGHT_BASE_URL
    ? undefined
    : {
        command: "npm run build && npm run preview",
        cwd: "..",
        url: "http://localhost:4173",
        reuseExistingServer: !process.env.CI,
        timeout: 60_000,
      },
});
