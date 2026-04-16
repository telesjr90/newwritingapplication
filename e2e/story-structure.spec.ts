import { expect, test } from '@playwright/test';

test.describe('Story Structure Visualization', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/story-structure');
  });

  test('should display story structure visualization', async ({ page }) => {
    // Load sample story
    await page.getByTestId('load-sample').click();
    await page.getByRole('button', { name: 'Visualize' }).click();

    // Check structure components are rendered
    await expect(page.getByTestId('story-structure')).toBeVisible();
    await expect(page.getByText('Act 1')).toBeVisible();
    await expect(page.getByText('Scene 1')).toBeVisible();

    // Verify interactive elements
    await page.getByText('Scene 1').click();
    await expect(page.getByTestId('scene-details')).toBeVisible();
    await expect(page.getByText('Opening scene')).toBeVisible();
  });

  test('should support structure navigation', async ({ page }) => {
    await page.getByTestId('load-sample').click();
    await page.getByRole('button', { name: 'Visualize' }).click();

    // Navigate between acts
    await page.getByRole('button', { name: 'Act 2' }).click();
    await expect(page.getByText('Rising action')).toBeVisible();
    await expect(page.getByText('Midpoint')).toBeVisible();

    // Test timeline navigation
    await page.getByTestId('timeline-slider').click();
    await expect(page.getByTestId('current-position')).toBeVisible();
  });

  test('should allow structure editing', async ({ page }) => {
    await page.getByTestId('load-sample').click();
    await page.getByRole('button', { name: 'Visualize' }).click();

    // Add new scene
    await page.getByRole('button', { name: 'Add Scene' }).click();
    await page.getByTestId('scene-title-input').fill('New Test Scene');
    await page.getByTestId('scene-description-input').fill('Description for test scene');
    await page.getByRole('button', { name: 'Save' }).click();

    // Verify new scene appears
    await expect(page.getByText('New Test Scene')).toBeVisible();
  });

  test('should handle different visualization modes', async ({ page }) => {
    await page.getByTestId('load-sample').click();
    await page.getByRole('button', { name: 'Visualize' }).click();

    // Switch between visualization modes
    await page.getByRole('button', { name: 'Timeline View' }).click();
    await expect(page.getByTestId('timeline-visualization')).toBeVisible();

    await page.getByRole('button', { name: 'Tree View' }).click();
    await expect(page.getByTestId('tree-visualization')).toBeVisible();

    await page.getByRole('button', { name: 'Network View' }).click();
    await expect(page.getByTestId('network-visualization')).toBeVisible();
  });

  test('should support story analysis features', async ({ page }) => {
    await page.getByTestId('load-sample').click();
    await page.getByRole('button', { name: 'Visualize' }).click();

    // Open analysis panel
    await page.getByRole('button', { name: 'Analyze Structure' }).click();
    await expect(page.getByTestId('structure-analysis')).toBeVisible();

    // Check analysis metrics
    await expect(page.getByTestId('pacing-analysis')).toBeVisible();
    await expect(page.getByTestId('tension-graph')).toBeVisible();
    await expect(page.getByTestId('character-arcs')).toBeVisible();
  });

  test('should handle collaborative features', async ({ browser }) => {
    // Create two contexts for collaboration testing
    const context1 = await browser.newContext();
    const context2 = await browser.newContext();

    const page1 = await context1.newPage();
    const page2 = await context2.newPage();

    // Load same story in both contexts
    await page1.goto('/story-structure');
    await page2.goto('/story-structure');

    await page1.getByTestId('load-sample').click();
    await page1.getByRole('button', { name: 'Visualize' }).click();

    // Make changes in first context
    await page1.getByRole('button', { name: 'Add Scene' }).click();
    await page1.getByTestId('scene-title-input').fill('Collaborative Scene');
    await page1.getByRole('button', { name: 'Save' }).click();

    // Verify changes appear in second context
    await expect(page2.getByText('Collaborative Scene')).toBeVisible();

    // Cleanup
    await context1.close();
    await context2.close();
  });
});
