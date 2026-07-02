import { test, expect } from '@playwright/test';
import * as path from 'path';

test.describe('Admin Import E2E Test', () => {
  test('should login as admin, navigate to import tab, and upload a CSV', async ({ page }) => {
    test.setTimeout(120000);

    // Login as the seeded admin
    await page.goto('/login');
    await page.waitForSelector('form');
    await page.fill('#email', 'admin@deepquiz.com');
    await page.fill('#password', 'admin123');
    await page.click('button[type="submit"]');
    
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 15000 });

    // Navigate to Admin Dashboard
    await page.goto('/admin');
    await expect(page).toHaveURL(/\/admin/);

    // Click Bulk Import Tab
    const importTabBtn = page.locator('button:has-text("Bulk Import")');
    await importTabBtn.click();
    
    // Select Topic
    const select = page.locator('select');
    await select.waitFor({ state: 'visible' });
    const options = await select.locator('option').all();
    if (options.length > 1) {
        // Select the second option (first is placeholder)
        const val = await options[1].getAttribute('value');
        if (val) {
            await select.selectOption(val);
        }
    }
    
    // Upload file
    const fileInput = page.locator('input[type="file"]');
    const filePath = path.resolve(__dirname, 'fixtures/test_import.csv');
    await fileInput.setInputFiles(filePath);
    
    // Click Start Import
    const startBtn = page.locator('button:has-text("Start Import")');
    await startBtn.click();
    
    // Check results panel
    await expect(page.locator('h3:has-text("Import Results")')).toBeVisible();
    await expect(page.locator('div:has-text("Imported")').first()).toBeVisible({ timeout: 15000 });
    
    const importedText = await page.locator('div:has-text("Imported")').first().locator('.text-2xl').textContent();
    console.log("Imported rows:", importedText);
    expect(Number(importedText)).toBeGreaterThanOrEqual(1);
    
    const invalidText = await page.locator('div:has-text("Invalid")').first().locator('.text-2xl').textContent();
    console.log("Invalid rows:", invalidText);
    expect(Number(invalidText)).toBeGreaterThanOrEqual(1);

    const dupText = await page.locator('div:has-text("Duplicates")').first().locator('.text-2xl').textContent();
    console.log("Duplicate rows:", dupText);
    expect(Number(dupText)).toBeGreaterThanOrEqual(1);
  });
});
