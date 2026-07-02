import { test, expect } from '@playwright/test';

test.describe('Offline Quiz Library E2E Test', () => {
  test('should explore categories, view quizzes, start a quiz in exam mode, submit answers, and view results review', async ({ page }) => {
    test.setTimeout(120000);
    // 1. Register a new user
    const uniqueId = Date.now();
    const testUser = {
      firstName: `Offline${uniqueId}`,
      lastName: 'User',
      email: `offline${uniqueId}@example.com`,
      password: 'password123'
    };

    await page.goto('/register');
    await page.waitForSelector('form');

    await page.fill('#firstName', testUser.firstName);
    await page.fill('#lastName', testUser.lastName);
    await page.fill('#email', testUser.email);
    await page.fill('#password', testUser.password);

    await page.click('button[type="submit"]');

    // Assert redirect to dashboard
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 15000 });

    // 2. Locate and search Explore Categories
    const categoriesHeading = page.locator('h3', { hasText: 'Explore Categories' });
    await expect(categoriesHeading).toBeVisible({ timeout: 15000 });
    const searchInput = page.locator('input[placeholder="Search categories..."]');
    await expect(searchInput).toBeVisible();

    await searchInput.fill('Computer Science');
    // Click Computer Science card
    const csCard = page.locator('h4:has-text("Computer Science")').first();
    await csCard.click();

    // Assert category detail page load
    await expect(page).toHaveURL(/\/dashboard\/categories\/[a-zA-Z0-9-]+/, { timeout: 15000 });

    // 3. View quiz list and open details modal
    await page.waitForSelector('h1');
    const categoryName = await page.locator('h1').textContent();
    expect(categoryName).toContain('Computer Science');

    const title = page.locator('h3').first();
    const quizTitle = await title.textContent() || '';
    const detailsBtn = page.locator('button:has-text("Details")').first();
    await detailsBtn.click({ force: true });

    // Verify Modal details
    await page.waitForSelector(`h2:has-text("${quizTitle}")`, { timeout: 15000 });
    
    // Toggle Exam Mode (uncheck Instant Answer Mode)
    const instantModeCheckbox = page.locator('input[type="checkbox"]');
    await instantModeCheckbox.uncheck();

    // Start Quiz
    const startBtn = page.locator('button:has-text("Start Quiz")');
    await startBtn.click();

    // 4. Play Quiz
    await expect(page).toHaveURL(/\/quiz\/[a-zA-Z0-9-]+\?mode=exam/, { timeout: 15000 });

    let isLastQuestion = false;
    let questionsPlayed = 0;

    while (!isLastQuestion) {
      questionsPlayed++;
      
      const questionHeading = page.locator('h2').first();
      const questionText = await questionHeading.textContent();
      console.log(`[Offline E2E] Playing question ${questionsPlayed}: "${questionText}"`);

      // Assert no mock placeholder
      expect(questionText).not.toContain('Mock');

      // Click first option button
      const firstOption = page.locator('.quiz-option-button:not([disabled])').first();
      await firstOption.click({ force: true });

      // Check if Submit button is visible
      const submitButton = page.locator('button:has-text("Submit Quiz")');
      const submitVisible = await submitButton.isVisible();

      if (submitVisible) {
        isLastQuestion = true;
        console.log('Submitting offline quiz...');
        await submitButton.click();
      } else {
        // Go Next
        const nextButton = page.locator('button:has-text("Next")').first();
        await nextButton.click();
        await page.waitForTimeout(500);
      }
    }

    // 5. Results Verification
    await expect(page).toHaveURL(/\/quiz\/[a-zA-Z0-9-]+\/results/, { timeout: 20000 });
    
    await page.waitForSelector('h1:has-text("Quiz Completed!")');
    
    // Verify accuracy and detailed review cards
    const accuracyElement = page.locator('span:has-text("Accuracy")').locator('xpath=..').locator('span').last();
    const accuracyValue = await accuracyElement.textContent();
    console.log(`Final Accuracy: ${accuracyValue}`);

    await page.waitForSelector('h2:has-text("Question Review")');
    const reviewCards = page.locator('.glass-panel');
    const reviewCount = await reviewCards.count();
    expect(reviewCount).toBeGreaterThan(0);

    // Return to dashboard
    const goDashBtn = page.locator('button:has-text("Go Dashboard")');
    await goDashBtn.click();
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 15000 });
    console.log('Offline Library E2E test passed successfully!');
  });
});
