import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("./");
  await page.getByLabel("Username").fill("admin");
  await page.getByLabel("Password").fill("admin123");
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.getByTestId("generate-btn")).toBeVisible();
});

test("[C49] static JSON with no placeholder generates a QR matching the input exactly", async ({ page }) => {
  const staticPayload = `{"event":"checkin","location":"front-desk"}`;
  await page.getByTestId("template-input").fill(staticPayload);
  await page.getByTestId("generate-btn").click();

  await expect(page.getByTestId("qr-payload")).toHaveText(staticPayload);
});

test("[C50] {timestamp} placeholder resolves to a valid, parseable timestamp", async ({ page }) => {
  await page.getByTestId("template-input").fill(`{"event":"checkin","timestamp":"{timestamp}"}`);
  await page.getByTestId("generate-btn").click();

  const payload = await page.getByTestId("qr-payload").textContent();
  const parsed = JSON.parse(payload ?? "{}");

  expect(parsed.timestamp).toBeTruthy();
  expect(Number.isNaN(Date.parse(parsed.timestamp))).toBe(false);
});

test("[C51] clicking Generate again updates the resolved timestamp", async ({ page }) => {
  await page.getByTestId("template-input").fill(`{"event":"checkin","timestamp":"{timestamp}"}`);

  await page.getByTestId("generate-btn").click();
  const firstPayload = await page.getByTestId("qr-payload").textContent();

  await page.waitForTimeout(10);
  await page.getByTestId("generate-btn").click();
  const secondPayload = await page.getByTestId("qr-payload").textContent();

  expect(secondPayload).not.toEqual(firstPayload);
});
