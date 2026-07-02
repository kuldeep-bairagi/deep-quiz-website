# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: admin-import.spec.ts >> Admin Import E2E Test >> should login as admin, navigate to import tab, and upload a CSV
- Location: tests\admin-import.spec.ts:5:7

# Error details

```
Error: expect(page).toHaveURL(expected) failed

Expected pattern: /\/dashboard/
Received string:  "http://127.0.0.1/login"
Timeout: 15000ms

Call log:
  - Expect "toHaveURL" with timeout 15000ms
    32 × unexpected value "http://127.0.0.1/login"

```

```yaml
- banner:
  - link "Deep Quiz":
    - /url: /
  - navigation:
    - link "Login":
      - /url: /login
    - link "Sign Up":
      - /url: /register
- main:
  - heading "Welcome Back" [level=1]
  - text: "[object Object] Email Address"
  - textbox "Email Address":
    - /placeholder: you@example.com
    - text: admin@deepquiz.com
  - text: Password
  - textbox "Password":
    - /placeholder: ••••••••
    - text: admin123
  - button "Sign In"
  - paragraph:
    - text: Don't have an account?
    - link "Sign up":
      - /url: /register
- contentinfo:
  - paragraph: © 2026 AI Quiz Platform. All rights reserved.
- alert
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | import * as path from 'path';
  3  | 
  4  | test.describe('Admin Import E2E Test', () => {
  5  |   test('should login as admin, navigate to import tab, and upload a CSV', async ({ page }) => {
  6  |     test.setTimeout(120000);
  7  | 
  8  |     // Login as the seeded admin
  9  |     await page.goto('/login');
  10 |     await page.waitForSelector('form');
  11 |     await page.fill('#email', 'admin@deepquiz.com');
  12 |     await page.fill('#password', 'admin123');
  13 |     await page.click('button[type="submit"]');
  14 |     
> 15 |     await expect(page).toHaveURL(/\/dashboard/, { timeout: 15000 });
     |                        ^ Error: expect(page).toHaveURL(expected) failed
  16 | 
  17 |     // Navigate to Admin Dashboard
  18 |     await page.goto('/admin');
  19 |     await expect(page).toHaveURL(/\/admin/);
  20 | 
  21 |     // Click Bulk Import Tab
  22 |     const importTabBtn = page.locator('button:has-text("Bulk Import")');
  23 |     await importTabBtn.click();
  24 |     
  25 |     // Select Topic
  26 |     const select = page.locator('select');
  27 |     await select.waitFor({ state: 'visible' });
  28 |     const options = await select.locator('option').all();
  29 |     if (options.length > 1) {
  30 |         // Select the second option (first is placeholder)
  31 |         const val = await options[1].getAttribute('value');
  32 |         if (val) {
  33 |             await select.selectOption(val);
  34 |         }
  35 |     }
  36 |     
  37 |     // Upload file
  38 |     const fileInput = page.locator('input[type="file"]');
  39 |     const filePath = path.resolve(__dirname, 'fixtures/test_import.csv');
  40 |     await fileInput.setInputFiles(filePath);
  41 |     
  42 |     // Click Start Import
  43 |     const startBtn = page.locator('button:has-text("Start Import")');
  44 |     await startBtn.click();
  45 |     
  46 |     // Check results panel
  47 |     await expect(page.locator('h3:has-text("Import Results")')).toBeVisible();
  48 |     await expect(page.locator('div:has-text("Imported")').first()).toBeVisible({ timeout: 15000 });
  49 |     
  50 |     const importedText = await page.locator('div:has-text("Imported")').first().locator('.text-2xl').textContent();
  51 |     console.log("Imported rows:", importedText);
  52 |     expect(Number(importedText)).toBeGreaterThanOrEqual(1);
  53 |     
  54 |     const invalidText = await page.locator('div:has-text("Invalid")').first().locator('.text-2xl').textContent();
  55 |     console.log("Invalid rows:", invalidText);
  56 |     expect(Number(invalidText)).toBeGreaterThanOrEqual(1);
  57 | 
  58 |     const dupText = await page.locator('div:has-text("Duplicates")').first().locator('.text-2xl').textContent();
  59 |     console.log("Duplicate rows:", dupText);
  60 |     expect(Number(dupText)).toBeGreaterThanOrEqual(1);
  61 |   });
  62 | });
  63 | 
```