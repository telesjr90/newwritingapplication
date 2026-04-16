import { test, expect } from '@playwright/test';

test.describe('Analysis E2E Tests', () => {
    test('should analyze text through UI', async ({ page }) => {
        await page.goto('/');
        
        // Input text
        await page.fill('[data-testid="text-input"]', 'Test story text');
        await page.click('[data-testid="analyze-button"]');

        // Wait for analysis
        await expect(page.locator('[data-testid="analysis-results"]'))
            .toBeVisible({ timeout: 5000 });

        // Verify results
        const characters = page.locator('[data-testid="character-list"] li');
        await expect(characters).toHaveCount(1);
    });

    test('should handle real-time updates', async ({ page }) => {
        await page.goto('/workspace');

        // Start analysis
        await page.fill('[data-testid="text-input"]', 'Long story text...');
        await page.click('[data-testid="analyze-button"]');

        // Verify progress updates
        const progress = page.locator('[data-testid="analysis-progress"]');
        await expect(progress).toBeVisible();
        await expect(progress).toHaveText(/\d+%/);

        // Verify completion
        await expect(page.locator('[data-testid="analysis-complete"]'))
            .toBeVisible({ timeout: 10000 });
    });
}); 