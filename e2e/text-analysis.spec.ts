import { expect, test } from '@playwright/test';

test.describe('Text Analysis Workflow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should analyze text and display results', async ({ page }) => {
    // Input text for analysis
    const textInput = await page.getByTestId('text-input');
    await textInput.fill('The old man walked slowly down the dusty road, his memories weighing heavier than his worn leather bag.');
    await page.getByRole('button', { name: 'Analyze' }).click();

    // Wait for analysis to complete
    await expect(page.getByTestId('analysis-loading')).toBeVisible();
    await expect(page.getByTestId('analysis-loading')).not.toBeVisible();

    // Check metrics are displayed
    await expect(page.getByTestId('text-analysis-metrics')).toBeVisible();
    await expect(page.getByText(/Readability/)).toBeVisible();
    await expect(page.getByText(/Sentiment/)).toBeVisible();
    await expect(page.getByText(/Complexity/)).toBeVisible();

    // Check entities are detected
    await expect(page.getByTestId('text-analysis-entities')).toBeVisible();
    await expect(page.getByText('old man')).toBeVisible();
    await expect(page.getByText('road')).toBeVisible();
  });

  test('should handle long text analysis', async ({ page }) => {
    // Load sample long text
    await page.getByTestId('load-sample').click();
    await page.getByRole('button', { name: 'Analyze' }).click();

    // Check progress indicators
    await expect(page.getByTestId('analysis-progress')).toBeVisible();
    await expect(page.getByTestId('analysis-progress')).toHaveText(/Processing/);

    // Wait for analysis completion
    await expect(page.getByTestId('analysis-complete')).toBeVisible({ timeout: 10000 });

    // Verify detailed analysis sections
    await expect(page.getByTestId('character-analysis')).toBeVisible();
    await expect(page.getByTestId('theme-analysis')).toBeVisible();
    await expect(page.getByTestId('plot-analysis')).toBeVisible();
  });

  test('should handle errors gracefully', async ({ page }) => {
    // Trigger error by submitting empty text
    await page.getByRole('button', { name: 'Analyze' }).click();

    // Check error message
    await expect(page.getByTestId('error-message')).toBeVisible();
    await expect(page.getByText(/Please enter text for analysis/)).toBeVisible();

    // Verify retry functionality
    await page.getByRole('button', { name: 'Retry' }).click();
    await expect(page.getByTestId('error-message')).not.toBeVisible();
  });

  test('should persist analysis results', async ({ page, context }) => {
    // Perform initial analysis
    const textInput = await page.getByTestId('text-input');
    await textInput.fill('Test text for persistence check.');
    await page.getByRole('button', { name: 'Analyze' }).click();

    // Wait for analysis completion
    await expect(page.getByTestId('analysis-complete')).toBeVisible();

    // Store analysis ID
    const analysisId = await page.getByTestId('analysis-id').textContent();

    // Open new tab and verify persistence
    const newPage = await context.newPage();
    await newPage.goto('/history');
    await expect(newPage.getByText(analysisId!)).toBeVisible();

    // Load saved analysis
    await newPage.getByText(analysisId!).click();
    await expect(newPage.getByTestId('text-analysis-metrics')).toBeVisible();
  });

  test('should support analysis comparison', async ({ page }) => {
    // Perform first analysis
    await page.getByTestId('text-input').fill('First text for comparison.');
    await page.getByRole('button', { name: 'Analyze' }).click();
    await expect(page.getByTestId('analysis-complete')).toBeVisible();

    // Perform second analysis
    await page.getByTestId('text-input').fill('Second text for comparison.');
    await page.getByRole('button', { name: 'Analyze' }).click();
    await expect(page.getByTestId('analysis-complete')).toBeVisible();

    // Open comparison view
    await page.getByRole('button', { name: 'Compare' }).click();
    await expect(page.getByTestId('comparison-view')).toBeVisible();

    // Check comparison metrics
    await expect(page.getByTestId('metrics-comparison')).toBeVisible();
    await expect(page.getByTestId('entities-comparison')).toBeVisible();
    await expect(page.getByTestId('themes-comparison')).toBeVisible();
  });
});
