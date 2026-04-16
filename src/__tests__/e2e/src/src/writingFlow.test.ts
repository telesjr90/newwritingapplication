import { expect, test } from '@playwright/test';

test.describe('Writing Assistant E2E Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:3000');
  });

  test('complete writing flow with character analysis', async ({ page }) => {
    // Start a new writing session
    await page.click('button:text("New Session")');

    // Write some content
    const editor = page.locator('[data-testid="writing-editor"]');
    await editor.click();
    await editor.type(`
      John entered the dimly lit room, his determination evident in every step.
      Sarah watched from the shadows, calculating her next move carefully.
      The tension between them was palpable, a result of years of rivalry.
    `);

    // Wait for analysis to complete
    await page.waitForSelector('[data-testid="analysis-complete"]');

    // Check character analysis panel
    const characterPanel = page.locator('[data-testid="character-panel"]');
    await expect(characterPanel.locator('text=John')).toBeVisible();
    await expect(characterPanel.locator('text=Sarah')).toBeVisible();

    // Verify character traits
    await page.click('text=John');
    const traits = page.locator('[data-testid="character-traits"]');
    await expect(traits.locator('text=determined')).toBeVisible();

    // Check relationship analysis
    const relationshipPanel = page.locator(
      '[data-testid="relationship-panel"]'
    );
    await expect(relationshipPanel.locator('text=rivalry')).toBeVisible();

    // Save progress
    await page.click('button:text("Save Progress")');
    await page.waitForSelector('text=Progress saved successfully');

    // Check writing goals
    const goalPanel = page.locator('[data-testid="goal-panel"]');
    const wordCount = await goalPanel
      .locator('[data-testid="word-count"]')
      .textContent();
    expect(parseInt(wordCount || '0')).toBeGreaterThan(0);

    // Generate writing suggestions
    await page.click('button:text("Get Suggestions")');
    await page.waitForSelector('[data-testid="suggestions-panel"]');
    const suggestions = page.locator('[data-testid="suggestion-item"]');
    await expect(suggestions.first()).toBeVisible();

    // End session
    await page.click('button:text("End Session")');
    await page.waitForSelector('text=Session ended successfully');
  });

  test('offline functionality', async ({ page, context }) => {
    // Start offline mode
    await context.setOffline(true);

    // Load existing session
    await page.click('button:text("Load Session")');
    await page.click('text=My Previous Session');

    // Verify content loaded
    const editor = page.locator('[data-testid="writing-editor"]');
    await expect(editor).not.toBeEmpty();

    // Make changes offline
    await editor.click();
    await editor.type(
      'Mike joined them, breaking the silence with his arrival.'
    );

    // Save while offline
    await page.click('button:text("Save Progress")');
    await page.waitForSelector('text=Changes saved locally');

    // Restore online mode
    await context.setOffline(false);
    await page.waitForSelector('text=Changes synced successfully');
  });

  test('performance requirements', async ({ page }) => {
    // Measure initial load time
    const startTime = Date.now();
    await page.goto('http://localhost:3000');
    const loadTime = Date.now() - startTime;
    expect(loadTime).toBeLessThan(1500); // Should load in < 1.5s

    // Test editor responsiveness
    const editor = page.locator('[data-testid="writing-editor"]');
    await editor.click();

    const typeStart = Date.now();
    await editor.type('Quick brown fox');
    const typeTime = Date.now() - typeStart;
    expect(typeTime).toBeLessThan(100); // Should respond in < 100ms

    // Test analysis performance
    const analysisStart = Date.now();
    await page.click('button:text("Analyze")');
    await page.waitForSelector('[data-testid="analysis-complete"]');
    const analysisTime = Date.now() - analysisStart;
    expect(analysisTime).toBeLessThan(1000); // Should complete in < 1s
  });

  test('accessibility requirements', async ({ page }) => {
    // Test keyboard navigation
    await page.keyboard.press('Tab');
    await expect(page.locator(':focus')).toHaveAttribute(
      'aria-label',
      'New Session'
    );

    // Test screen reader content
    const editor = page.locator('[data-testid="writing-editor"]');
    await expect(editor).toHaveAttribute('aria-label', 'Writing Editor');

    // Test color contrast
    const contrast = await page.evaluate(() => {
      const element = document.querySelector('[data-testid="writing-editor"]');
      if (!element) return null;
      const styles = window.getComputedStyle(element);
      return styles.backgroundColor;
    });
    expect(contrast).toBeTruthy();

    // Test ARIA landmarks
    await expect(page.locator('main')).toHaveAttribute('role', 'main');
    await expect(page.locator('nav')).toHaveAttribute('role', 'navigation');
  });
});
