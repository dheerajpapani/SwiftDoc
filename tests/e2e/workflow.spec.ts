import { test, expect } from '@playwright/test';

test.describe('SwiftDoc Core Workflow', () => {
    test('User can authenticate and generate a document', async ({ page }) => {
        // 1. Navigate to landing page
        await page.goto('/');

        // 2. Auth Flow (Mocking or real if test env has a test user)
        // Note: In real E2E, we suggest using Playwright's global setup to preserve auth state
        await page.goto('/login');
        await page.fill('input[type="email"]', 'test@swiftdoc.ai');
        await page.fill('input[type="password"]', 'TestPass123!');
        await page.click('button:has-text("Sign In")');

        // Wait for Dashboard redirection
        await expect(page).toHaveURL('/dashboard');

        // 3. Genesis - Enter Topic
        await page.goto('/');
        const topicInput = page.getByPlaceholder(/e.g. AI Integration Strategy/i);
        await topicInput.fill('E2E Test Document Generation');

        // 4. Generate AI Document
        const generateBtn = page.getByRole('button', { name: /Generate/i });
        await expect(generateBtn).toBeEnabled();
        await generateBtn.click();

        // 5. Verify Outline Step loaded
        // Wait for AI to finish architecture
        await expect(page.getByText(/Document Architecture/i)).toBeVisible({ timeout: 15000 });

        // 6. Proceed to Editor
        await page.click('button:has-text("Move to Editor")');
        await expect(page.getByText(/Refine Content/i)).toBeVisible();

        // 7. Export Customizer
        await page.click('button:has-text("Finalize & Export")');
        await expect(page.getByText(/Export Type/i)).toBeVisible();
    });
});
