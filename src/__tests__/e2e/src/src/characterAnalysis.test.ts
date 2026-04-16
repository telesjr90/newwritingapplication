import { expect, test } from '@playwright/test';
import { performanceMonitor } from '../../performance/monitor';
import { WorkerPool } from '../../workers/pool';

test.describe('Character Analysis System', () => {
  let workerPool: WorkerPool;

  test.beforeAll(async () => {
    workerPool = WorkerPool.getInstance({
      minWorkers: 2,
      maxWorkers: 4,
    });
  });

  test.afterAll(async () => {
    await workerPool.shutdown();
  });

  test('should analyze character development in a story', async ({ page }) => {
    await page.goto('/');

    // Open editor
    await page.click('[data-testid="editor-button"]');

    // Write a story with character development
    const storyText = `
      John walked into the room, his hands trembling. He had never been so nervous before.
      As he faced the crowd, memories of his past failures flooded his mind.
      But this time was different. He took a deep breath, stood tall, and began to speak.
      The words flowed naturally, and he could see the audience hanging on every word.
      When he finished, the applause was deafening. John had finally overcome his fear.
    `;

    await page.fill('[data-testid="editor-content"]', storyText);

    // Wait for analysis to complete
    await page.waitForSelector('[data-testid="analysis-complete"]');

    // Check character panel
    const characterPanel = page.locator('[data-testid="character-panel"]');
    await expect(characterPanel).toBeVisible();

    // Verify character detection
    const characterName = characterPanel.locator('text=John');
    await expect(characterName).toBeVisible();

    // Check emotional journey
    const emotionalJourney = characterPanel.locator(
      '[data-testid="emotional-journey"]'
    );
    await expect(emotionalJourney).toContainText('nervous');
    await expect(emotionalJourney).toContainText('confident');

    // Verify character arc
    const characterArc = characterPanel.locator(
      '[data-testid="character-arc"]'
    );
    await expect(characterArc).toContainText('Overcoming Fear');

    // Check performance
    const metrics = performanceMonitor.getWorkerMetrics();
    expect(metrics.taskLatency).toBeLessThan(1000);
  });

  test('should handle multiple characters and relationships', async ({
    page,
  }) => {
    await page.goto('/');
    await page.click('[data-testid="editor-button"]');

    const storyText = `
      Sarah watched as Michael entered the cafe. Their eyes met briefly before both looked away.
      They hadn't spoken since the argument last week, and the tension was palpable.
      Emma, the waitress, noticed the awkward silence and tried to lighten the mood.
      "The usual?" she asked them both, remembering their regular orders from happier times.
      Michael nodded while Sarah mumbled a quiet "yes." Emma sighed, hoping they would reconcile.
    `;

    await page.fill('[data-testid="editor-content"]', storyText);
    await page.waitForSelector('[data-testid="analysis-complete"]');

    // Check character list
    const characterList = page.locator('[data-testid="character-list"]');
    await expect(characterList).toContainText('Sarah');
    await expect(characterList).toContainText('Michael');
    await expect(characterList).toContainText('Emma');

    // Verify relationship detection
    const relationships = page.locator('[data-testid="relationship-map"]');
    await expect(relationships).toContainText('Sarah - Michael');
    await expect(relationships).toContainText('Tension');

    // Check conflict analysis
    const conflicts = page.locator('[data-testid="conflict-analysis"]');
    await expect(conflicts).toContainText('Unresolved Argument');
  });

  test('should track character development over time', async ({ page }) => {
    await page.goto('/');
    await page.click('[data-testid="editor-button"]');

    // Write story in multiple steps
    const scenes = [
      `Alice stood at the edge of the forest, fear gripping her heart.`,
      `She took a tentative step forward, remembering her training.`,
      `With each step, her confidence grew stronger.`,
      `By the time she reached the clearing, Alice was ready for anything.`,
    ];

    for (const scene of scenes) {
      await page.fill('[data-testid="editor-content"]', scene);
      await page.waitForSelector('[data-testid="analysis-complete"]');

      // Save progress
      await page.click('[data-testid="save-button"]');
      await page.waitForSelector('[data-testid="save-complete"]');
    }

    // Check character progression
    const progression = page.locator('[data-testid="character-progression"]');
    await expect(progression).toContainText('Growth Arc');
    await expect(progression).toContainText('Increasing Confidence');
  });

  test('should handle complex emotional states', async ({ page }) => {
    await page.goto('/');
    await page.click('[data-testid="editor-button"]');

    const storyText = `
      David smiled, but his eyes betrayed his sadness. He was happy for his friend's success,
      yet couldn't help feeling envious. The mix of emotions left him confused and frustrated.
      Part of him wanted to celebrate, while another part wanted to be alone.
      He struggled with this internal conflict, trying to be a good friend while processing his own feelings.
    `;

    await page.fill('[data-testid="editor-content"]', storyText);
    await page.waitForSelector('[data-testid="analysis-complete"]');

    // Check emotional analysis
    const emotions = page.locator('[data-testid="emotional-analysis"]');
    await expect(emotions).toContainText('Mixed Emotions');
    await expect(emotions).toContainText('Internal Conflict');

    // Verify emotional complexity
    const complexity = page.locator('[data-testid="emotional-complexity"]');
    await expect(complexity).toContainText('High');
  });

  test('should persist analysis results', async ({ page }) => {
    await page.goto('/');
    await page.click('[data-testid="editor-button"]');

    const storyText = `Tom faced the challenge with determination.`;
    await page.fill('[data-testid="editor-content"]', storyText);
    await page.waitForSelector('[data-testid="analysis-complete"]');

    // Save analysis
    await page.click('[data-testid="save-button"]');
    await page.waitForSelector('[data-testid="save-complete"]');

    // Reload page
    await page.reload();
    await page.waitForSelector('[data-testid="analysis-complete"]');

    // Verify analysis persisted
    const characterPanel = page.locator('[data-testid="character-panel"]');
    await expect(characterPanel).toContainText('Tom');
    await expect(characterPanel).toContainText('Determination');
  });

  test('should handle concurrent analysis requests', async ({ page }) => {
    await page.goto('/');
    await page.click('[data-testid="editor-button"]');

    // Create multiple analysis requests
    const updates = [
      'Mark began his journey.',
      'Lisa joined the adventure.',
      'Both faced the challenge together.',
    ];

    // Submit updates rapidly
    for (const update of updates) {
      await page.fill('[data-testid="editor-content"]', update);
    }

    // Wait for all analyses to complete
    await page.waitForSelector('[data-testid="analysis-complete"]');

    // Verify final state is correct
    const characterList = page.locator('[data-testid="character-list"]');
    await expect(characterList).toContainText('Mark');
    await expect(characterList).toContainText('Lisa');

    // Check performance under load
    const metrics = performanceMonitor.getWorkerMetrics();
    expect(metrics.taskLatency).toBeLessThan(1000);
  });

  test('should provide real-time analysis feedback', async ({ page }) => {
    await page.goto('/');
    await page.click('[data-testid="editor-button"]');

    // Enable real-time analysis
    await page.click('[data-testid="realtime-toggle"]');

    // Type story with pauses
    const story = 'Kate slowly realized the truth.';
    for (const char of story) {
      await page.type('[data-testid="editor-content"]', char);
      await page.waitForTimeout(100);
    }

    // Verify analysis updates
    const analysisUpdates = page.locator('[data-testid="analysis-updates"]');
    expect(await analysisUpdates.count()).toBeGreaterThan(1);

    // Check final analysis
    const characterPanel = page.locator('[data-testid="character-panel"]');
    await expect(characterPanel).toContainText('Kate');
    await expect(characterPanel).toContainText('Realization');
  });
});
