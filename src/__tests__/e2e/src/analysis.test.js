"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const test_1 = require("@playwright/test");
test_1.test.describe('Analysis E2E Tests', () => {
    (0, test_1.test)('should analyze text through UI', async ({ page }) => {
        await page.goto('/');
        // Input text
        await page.fill('[data-testid="text-input"]', 'Test story text');
        await page.click('[data-testid="analyze-button"]');
        // Wait for analysis
        await (0, test_1.expect)(page.locator('[data-testid="analysis-results"]'))
            .toBeVisible({ timeout: 5000 });
        // Verify results
        const characters = page.locator('[data-testid="character-list"] li');
        await (0, test_1.expect)(characters).toHaveCount(1);
    });
    (0, test_1.test)('should handle real-time updates', async ({ page }) => {
        await page.goto('/workspace');
        // Start analysis
        await page.fill('[data-testid="text-input"]', 'Long story text...');
        await page.click('[data-testid="analyze-button"]');
        // Verify progress updates
        const progress = page.locator('[data-testid="analysis-progress"]');
        await (0, test_1.expect)(progress).toBeVisible();
        await (0, test_1.expect)(progress).toHaveText(/\d+%/);
        // Verify completion
        await (0, test_1.expect)(page.locator('[data-testid="analysis-complete"]'))
            .toBeVisible({ timeout: 10000 });
    });
});
