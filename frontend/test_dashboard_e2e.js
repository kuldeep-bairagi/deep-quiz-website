const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();
  
  let hasErrors = false;
  page.on('console', msg => {
    if (msg.type() === 'error') {
      console.log(`[BROWSER ERROR]: ${msg.text()}`);
      hasErrors = true;
    } else {
      console.log(`[BROWSER LOG]: ${msg.text()}`);
    }
  });

  const uniqueId = Date.now();
  const email = `e2e${uniqueId}@test.com`;
  const password = 'password123';

  console.log('1. Navigating to Sign Up...');
  await page.goto('http://localhost:3000/register');
  
  console.log('2. Signing Up as', email);
  await page.fill('#firstName', 'E2E');
  await page.fill('#lastName', 'Test');
  await page.fill('#email', email);
  await page.fill('#password', password);
  await page.click('button[type="submit"]');

  console.log('3. Waiting for navigation to dashboard...');
  await page.waitForURL('**/dashboard', { timeout: 10000 }).catch(e => console.log('Timeout waiting for dashboard URL'));
  console.log('Current URL:', page.url());
  
  await page.waitForTimeout(2000);
  let dashboardVisible = await page.isVisible('.dashboard-layout');
  let errorVisible = await page.isVisible('text=Failed to load dashboard');
  if (errorVisible) {
    console.log('ERROR: UI shows Failed to load dashboard');
  } else if (!dashboardVisible) {
    console.log('ERROR: UI is stuck on Loading Dashboard');
  } else {
    console.log('SUCCESS: Dashboard loaded!');
  }

  console.log('4. Refreshing browser...');
  await page.reload();
  await page.waitForTimeout(2000);
  dashboardVisible = await page.isVisible('.dashboard-layout');
  if (!dashboardVisible) {
    console.log('ERROR: Dashboard failed after refresh');
  } else {
    console.log('SUCCESS: Dashboard loaded after refresh!');
  }

  console.log('5. Navigating to Profile / Logout...');
  await page.evaluate(() => {
    localStorage.clear();
  });
  await page.goto('http://localhost:3000/login');

  console.log('6. Logging in again...');
  await page.fill('#email', email);
  await page.fill('#password', password);
  await page.click('button[type="submit"]');

  await page.waitForURL('**/dashboard', { timeout: 10000 });
  await page.waitForTimeout(2000);
  dashboardVisible = await page.isVisible('.dashboard-layout');
  if (!dashboardVisible) {
    console.log('ERROR: Dashboard failed after re-login');
  } else {
    console.log('SUCCESS: Dashboard loaded after re-login!');
  }

  if (hasErrors) {
    console.log('FAILED: There were browser console errors during the test.');
  } else {
    console.log('PASSED: Zero runtime errors!');
  }

  await browser.close();
})();
