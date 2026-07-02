import { test, expect } from '@playwright/test';
import path from 'path';

test.describe('Quiz Flow E2E Test', () => {
  test('should register, generate a quiz from PDF upload, play it, and redirect back to dashboard', async ({ page }) => {
    test.setTimeout(120000);
    // 1. Navigate to /register and register a new test user with a random email
    const uniqueId = Date.now();
    const testUser = {
      firstName: `Test${uniqueId}`,
      lastName: 'User',
      email: `test${uniqueId}@example.com`,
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
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 30000 });

    // 2. Fill in the Topic Name with a unique ID to prevent parallel DB conflicts
    await page.waitForSelector('input[placeholder="e.g. Quantum Physics, History of Rome"]');
    await page.fill('input[placeholder="e.g. Quantum Physics, History of Rome"]', `AI Civil Engineering ${uniqueId}`);
    
    // Upload the PDF syllabus file
    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles(path.join(__dirname, 'test-syllabus.pdf'));

    // Wait for text extraction to populate the textarea
    const textarea = page.locator('textarea[placeholder="Paste your notes here..."]');
    await expect(textarea).toHaveValue(/Civil engineering is a professional engineering/, { timeout: 15000 });
    console.log('PDF text successfully extracted and verified in textarea!');

    // 3. Submit the form to generate the quiz
    await page.click('button:has-text("Create Quiz")');

    // 4. Assert that the page redirects to /quiz/[topicId]
    await expect(page).toHaveURL(/\/quiz\/[a-zA-Z0-9-]+/, { timeout: 30000 });

    // Capture screenshot of the quiz player page
    await page.screenshot({ path: 'C:/Users/Lenovo/.gemini/antigravity/brain/0e49694f-38de-4467-a5b0-ee4716f61497/quiz_player.png' });

    // 5. Once on the quiz player page, play the generated quiz
    await page.waitForSelector('.space-y-4 button');

    let isLastQuestion = false;
    let questionsPlayed = 0;

    while (!isLastQuestion) {
      questionsPlayed++;
      
      // Get the question heading element
      const questionHeading = page.locator('h2').first();
      const questionText = await questionHeading.textContent();
      console.log(`Playing question ${questionsPlayed}: "${questionText}"`);

      // ASSERT: The question must come from the PDF content and not be a mock placeholder
      expect(questionText).not.toContain('Mock');
      expect(questionText).toMatch(/(discipline|civil|surveying|elevation|engineering|maintenance|construction|built|leveling)/i);

      // Wait for the options to be visible and clickable
      await page.waitForSelector('.space-y-4 button');
      
      // Click Option A (first option button)
      const firstOption = page.locator('.quiz-option-button:not([disabled])').first();
      await firstOption.click({ force: true });

      // Check if "Submit Quiz" button is visible
      const submitButton = page.locator('button:has-text("Submit Quiz")');
      const submitVisible = await submitButton.isVisible();

      if (submitVisible) {
        isLastQuestion = true;
        console.log('Submitting the quiz...');
        await submitButton.click();
      } else {
        // Find and click the "Next" button
        const nextButton = page.locator('button:has-text("Next")').first();
        await nextButton.click();
        
        // Brief wait to allow transition to next question
        await page.waitForTimeout(500);
      }
    }

    // 6. Assert that the submission succeeds and redirects to results page
    await expect(page).toHaveURL(/\/quiz\/[a-zA-Z0-9-]+\/results/, { timeout: 20000 });

    // Click "Go Dashboard" button to return to dashboard
    await page.click('button:has-text("Go Dashboard")');
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 15000 });

    // Capture screenshot of dashboard after quiz completion
    await page.screenshot({ path: 'C:/Users/Lenovo/.gemini/antigravity/brain/0e49694f-38de-4467-a5b0-ee4716f61497/dashboard_completed.png' });
    console.log('Quiz session completed successfully, redirected back to dashboard!');
  });
});
