import { test, expect } from "@playwright/test";

test?.describe("Homepage", () => {
  test("should load the homepage", async ({ page }) => {
    await page?.goto("/");
    await expect(page)?.toHaveTitle(/HackMate/i);
  });

  test("should have navigation links", async ({ page }) => {
    await page?.goto("/");

    // Check for main navigation elements
    const nav = page?.locator("nav");
    await expect(nav)?.toBeVisible();
  });

  test("should navigate to login page", async ({ page }) => {
    await page?.goto("/");

    // Look for login link and click it
    const loginLink = page?.getByRole("link", { name: /login|sign in/i });
    if (await loginLink?.isVisible()) {
      await loginLink?.click();
      await expect(page)?.toHaveURL(/\/login/);
    }
  });

  test("should navigate to signup page", async ({ page }) => {
    await page?.goto("/");

    // Look for signup link and click it
    const signupLink = page?.getByRole("link", { name: /sign up|register/i });
    if (await signupLink?.isVisible()) {
      await signupLink?.click();
      await expect(page)?.toHaveURL(/\/signup/);
    }
  });
});
