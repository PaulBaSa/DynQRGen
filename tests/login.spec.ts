import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("./");
});

test("[C46] valid login succeeds and shows the QR generator", async ({ page }) => {
  await page.getByLabel("Username").fill("admin");
  await page.getByLabel("Password").fill("admin123");
  await page.getByRole("button", { name: "Log in" }).click();

  await expect(page.getByTestId("generate-btn")).toBeVisible();
});

test("[C47] invalid login shows an error and stays on the login screen", async ({ page }) => {
  await page.getByLabel("Username").fill("admin");
  await page.getByLabel("Password").fill("wrong-password");
  await page.getByRole("button", { name: "Log in" }).click();

  await expect(page.getByTestId("login-error")).toBeVisible();
  await expect(page.getByRole("button", { name: "Log in" })).toBeVisible();
});

test("[C48] session persists across a page reload", async ({ page }) => {
  await page.getByLabel("Username").fill("admin");
  await page.getByLabel("Password").fill("admin123");
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.getByTestId("generate-btn")).toBeVisible();

  await page.reload();

  await expect(page.getByTestId("generate-btn")).toBeVisible();
});
