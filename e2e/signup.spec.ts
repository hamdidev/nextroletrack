import { test, expect } from '@playwright/test';

test.describe('Sign Up', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/auth/sign-up');
  });

  test('should display sign up page', async ({ page }) => {
    await expect(
      page.getByRole('heading', { name: /Create an account/i })
    ).toBeVisible();
    await expect(page.getByLabelText(/Name/i)).toBeVisible();
    await expect(page.getByLabelText(/Email Address/i)).toBeVisible();
    await expect(page.getByLabelText(/Password/i)).toBeVisible();
  });

  test('should navigate to login page', async ({ page }) => {
    await page.getByRole('link', { name: /Sign In/i }).click();

    await expect(page).toHaveURL(/.*auth\/login.*/);
  });

  test('should show password strength requirements', async ({ page }) => {
    await expect(
      page.getByText(/Password must be at least 6 characters/i)
    ).toBeVisible();
  });

  test('should validate email format', async ({ page }) => {
    await page.getByLabel('Name').fill('Test User');
    await page.getByLabel('Email Address').fill('invalid');
    await page.getByLabel('Password').fill('password123');
    await page.getByRole('button', { name: /Sign Up/i }).click();

    await expect(page.getByText(/Invalid email address/i)).toBeVisible();
  });
});
