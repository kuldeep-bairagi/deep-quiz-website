import { test, expect } from '@playwright/test';

test.describe('Authentication Flow', () => {
  const uniqueId = Date.now();
  const testUser = {
    firstName: `Test${uniqueId}`,
    lastName: 'User',
    email: `test${uniqueId}@example.com`,
    password: 'password123'
  };

  test('should sign up a new user successfully', async ({ page }) => {
    page.on('console', msg => console.log('PAGE LOG:', msg.text()));
    page.on('pageerror', error => console.log(`PAGE ERROR: ${error.message}`));
    page.on('response', response => console.log(`RESPONSE: ${response.url()} ${response.status()}`));

    await page.goto('/register');
    
    // Wait for form to load
    await page.waitForSelector('form');

    // Fill out the form using ID locators
    await page.fill('#firstName', testUser.firstName);
    await page.fill('#lastName', testUser.lastName);
    await page.fill('#email', testUser.email);
    await page.fill('#password', testUser.password);

    // Click submit
    await page.click('button[type="submit"]');

    // Should redirect to dashboard
    await expect(page).toHaveURL(/\/dashboard/);
  });

  test('should login an existing user', async ({ page }) => {
    // First register the user to ensure it exists
    await page.request.post('/api/auth/register', {
      data: testUser
    });

    await page.goto('/login');
    
    await page.waitForSelector('form');

    await page.fill('#email', testUser.email);
    await page.fill('#password', testUser.password);
    
    await page.click('button[type="submit"]');

    await expect(page).toHaveURL(/\/dashboard/);
  });
});
