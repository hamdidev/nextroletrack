import { test, expect } from '@playwright/test';

test.describe('Homepage', () => {
  test('should display homepage correctly', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveTitle(/Trackr/);
    await expect(
      page.getByRole('heading', { name: /Welcome to Job Tracker/i })
    ).toBeVisible();
    await expect(
      page.getByText(/Track your job applications efficiently/i)
    ).toBeVisible();
  });

  test('should navigate to login page', async ({ page }) => {
    await page.goto('/');

    await page.getByRole('link', { name: /Get Started/i }).click();

    await expect(page).toHaveURL(/.*auth\/login.*/);
  });
});
