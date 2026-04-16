import {
  page,
  waitForLoad,
  clickButton,
  fillInput,
  getByTestId,
  getElectronWindow,
  takeScreenshot,
} from '../setup';

describe('Analysis System', () => {
  beforeEach(async () => {
    const window = await getElectronWindow();
    await window.goto('app://./index.html');
    await waitForLoad();

    // Create new project for each test
    await clickButton('New Project');
    await fillInput('Project Name', 'Analysis Test');
    await clickButton('Create');
  });

  it('performs character detection and analysis', async () => {
    // Upload test story
    const fileInput = await getByTestId('file-input');
    await fileInput.setInputFiles(['test-data/complex-story.txt']);
    await clickButton('Upload');

    // Configure analysis settings
    await clickButton('Analysis Settings');
    await fillInput('Confidence Threshold', '0.7');
    await fillInput('Relationship Strength Threshold', '0.5');
    await clickButton('Apply Settings');

    // Start analysis
    await clickButton('Analyze Characters');
    
    // Wait for analysis completion
    const progressBar = await getByTestId('analysis-progress');
    await expect(progressBar).toBeVisible();
    await page.waitForSelector('[data-testid="analysis-progress"]', { state: 'hidden' });

    // Verify character detection results
    const characterList = await getByTestId('character-list');
    const characters = await characterList.locator('.character-item');
    const count = await characters.count();
    expect(count).toBeGreaterThan(2);

    // Check character details
    await characters.first().click();
    const characterDetails = await getByTestId('character-details');
    await expect(characterDetails).toBeVisible();

    // Verify character attributes
    const traits = await getByTestId('character-traits');
    const relationships = await getByTestId('character-relationships');
    await expect(traits).toBeVisible();
    await expect(relationships).toBeVisible();

    // Take screenshot of analysis results
    await takeScreenshot('character-analysis-details');
  });

  it('analyzes character relationships', async () => {
    // Upload test story
    const fileInput = await getByTestId('file-input');
    await fileInput.setInputFiles(['test-data/relationship-story.txt']);
    await clickButton('Upload');

    // Start analysis
    await clickButton('Analyze Characters');
    await page.waitForSelector('[data-testid="analysis-progress"]', { state: 'hidden' });

    // Open relationship view
    await clickButton('View Relationships');
    const relationshipMatrix = await getByTestId('relationship-matrix');
    await expect(relationshipMatrix).toBeVisible();

    // Check relationship details
    const firstRelationship = await relationshipMatrix.locator('.relationship-cell').first();
    await firstRelationship.click();
    const relationshipDetails = await getByTestId('relationship-details');
    await expect(relationshipDetails).toBeVisible();

    // Verify relationship attributes
    const relationshipType = await getByTestId('relationship-type');
    const relationshipStrength = await getByTestId('relationship-strength');
    await expect(relationshipType).toBeVisible();
    await expect(relationshipStrength).toBeVisible();

    // Take screenshot of relationship analysis
    await takeScreenshot('relationship-analysis');
  });

  it('generates and interacts with network visualization', async () => {
    // Upload and analyze story
    const fileInput = await getByTestId('file-input');
    await fileInput.setInputFiles(['test-data/network-story.txt']);
    await clickButton('Upload');
    await clickButton('Analyze Characters');
    await page.waitForSelector('[data-testid="analysis-progress"]', { state: 'hidden' });

    // Open network view
    await clickButton('View Network');
    const network = await getByTestId('character-network');
    await expect(network).toBeVisible();

    // Test network interactions
    const nodes = await network.locator('.node');
    
    // Test node selection
    await nodes.first().click();
    const selectedNode = await network.locator('.node.selected');
    await expect(selectedNode).toBeVisible();

    // Test node hover
    await nodes.nth(1).hover();
    const hoveredNode = await network.locator('.node.hovered');
    await expect(hoveredNode).toBeVisible();

    // Test zoom controls
    await clickButton('Zoom In');
    await clickButton('Zoom Out');
    await clickButton('Reset View');

    // Test filtering
    await clickButton('Filter');
    await fillInput('Relationship Type', 'friend');
    await clickButton('Apply Filter');

    // Verify filtered view
    const filteredNodes = await network.locator('.node:not(.faded)');
    const filteredCount = await filteredNodes.count();
    expect(filteredCount).toBeLessThan(await nodes.count());

    // Take screenshot of network visualization
    await takeScreenshot('network-visualization');
  });

  it('handles incremental analysis updates', async () => {
    // Initial analysis
    const fileInput = await getByTestId('file-input');
    await fileInput.setInputFiles(['test-data/story-part1.txt']);
    await clickButton('Upload');
    await clickButton('Analyze Characters');
    await page.waitForSelector('[data-testid="analysis-progress"]', { state: 'hidden' });

    // Record initial character count
    const initialCharacters = await getByTestId('character-list')
      .locator('.character-item')
      .count();

    // Add more content
    await clickButton('Add Content');
    const additionalInput = await getByTestId('content-input');
    await fileInput.setInputFiles(['test-data/story-part2.txt']);
    await clickButton('Update Analysis');

    // Wait for incremental analysis
    await page.waitForSelector('[data-testid="analysis-progress"]', { state: 'hidden' });

    // Verify updated character count
    const updatedCharacters = await getByTestId('character-list')
      .locator('.character-item')
      .count();
    expect(updatedCharacters).toBeGreaterThan(initialCharacters);

    // Verify relationship updates
    await clickButton('View Network');
    const network = await getByTestId('character-network');
    const links = await network.locator('.link');
    expect(await links.count()).toBeGreaterThan(0);

    // Take screenshot of updated analysis
    await takeScreenshot('incremental-analysis-update');
  });

  it('provides analysis insights and statistics', async () => {
    // Perform analysis
    const fileInput = await getByTestId('file-input');
    await fileInput.setInputFiles(['test-data/analysis-story.txt']);
    await clickButton('Upload');
    await clickButton('Analyze Characters');
    await page.waitForSelector('[data-testid="analysis-progress"]', { state: 'hidden' });

    // Open insights view
    await clickButton('View Insights');
    const insightsPanel = await getByTestId('analysis-insights');
    await expect(insightsPanel).toBeVisible();

    // Check various metrics
    const characterCount = await getByTestId('character-count');
    const relationshipDensity = await getByTestId('relationship-density');
    const centralCharacter = await getByTestId('central-character');
    
    await expect(characterCount).toBeVisible();
    await expect(relationshipDensity).toBeVisible();
    await expect(centralCharacter).toBeVisible();

    // Verify data visualization
    const distributionChart = await getByTestId('relationship-distribution');
    await expect(distributionChart).toBeVisible();

    // Export insights
    await clickButton('Export Insights');
    const download = await page.waitForEvent('download');
    const path = await download.path();
    expect(path).toBeTruthy();

    // Take screenshot of insights
    await takeScreenshot('analysis-insights');
  });
}); 