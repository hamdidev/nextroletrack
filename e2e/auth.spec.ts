import { test, expect } from '@playwright/test';

test.describe('Authentication', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/auth/login');
  });

  test('should display login page', async ({ page }) => {
    await expect(
      page.getByRole('heading', { name: /Welcome back/i })
    ).toBeVisible();
    await expect(page.getByLabelText(/Email Address/i)).toBeVisible();
    await expect(page.getByLabelText(/Password/i)).toBeVisible();
  });

  test('should show Google sign in button', async ({ page }) => {
    await expect(
      page.getByRole('button', { name: /Sign in with Google/i })
    ).toBeVisible();
  });

  test('should navigate to sign up page', async ({ page }) => {
    await page.getByRole('link', { name: /Sign Up/i }).click();

    await expect(page).toHaveURL(/.*auth\/sign-up.*/);
  });

  test('should show validation error for invalid email', async ({ page }) => {
    await page.getByLabel('Email Address').fill('invalid-email');
    await page.getByLabel('Password').fill('password123');
    await page.getByRole('button', { name: /Sign In/i }).click();

    // Email validation should trigger
    await expect(page.getByText(/Invalid email address/i)).toBeVisible();
  });

  test('should show validation error for short password', async ({ page }) => {
    await page.getByLabel('Email Address').fill('test@example.com');
    await page.getByLabel('Password').fill('123');
    await page.getByRole('button', { name: /Sign In/i }).click();

    await expect(
      page.getByText(/Password must be at least 6 characters/i)
    ).toBeVisible();
  });
});
