import { expect, test } from "@playwright/test";
import users from "../users.json" with { type: "json" };

const user = users[0];

if (!user) {
  throw new Error("users.json must contain at least one user");
}

test("user can log in and create a bug", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Username").fill(user.username);
  await page.getByLabel("Password").fill(user.password);
  await page.getByRole("button", { name: "Login" }).click();

  await expect(page).toHaveURL(/\/board$/);
  await page.getByRole("button", { name: "New Bug" }).click();

  const dialog = page.getByRole("dialog", { name: "Create bug" });
  await expect(dialog).toBeVisible();

  const title = `Playwright-created bug ${Date.now()}`;
  const description = "Created by the Playwright end-to-end test.";

  await dialog.getByLabel("Title").fill(title);
  await dialog.getByLabel("Severity").selectOption("high");
  await dialog.getByLabel("Owner").fill(user.username);
  await dialog.getByLabel("Description").fill(description);

  const createResponse = page.waitForResponse(
    (response) =>
      response.url().endsWith("/api/bugs") &&
      response.request().method() === "POST",
  );
  await dialog.getByRole("button", { name: "Save" }).click();

  const response = await createResponse;
  expect(response.status()).toBe(201);
  await expect(response.json()).resolves.toMatchObject({
    title,
    severity: "high",
    owner: user.username,
    description,
  });
  await expect(dialog).toBeHidden();
});
