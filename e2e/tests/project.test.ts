import {
  page,
  electronApp,
  waitForLoad,
  clickButton,
  fillInput,
  getByTestId,
  getElectronWindow,
  takeScreenshot,
} from '../setup';

describe('Project Workflow', () => {
  beforeEach(async () => {
    const window = await getElectronWindow();
    await window.goto('app://./index.html');
    await waitForLoad();
  });

  it('creates a new project and performs character analysis', async () => {
    // Create new project
    await clickButton('New Project');
    await fillInput('Project Name', 'Test Project');
    await fillInput('Project Description', 'A test project for E2E testing');
    await clickButton('Create');

    // Verify project creation
    const projectTitle = await getByTestId('project-title');
    await expect(projectTitle).toHaveText('Test Project');

    // Upload test file
    const fileInput = await getByTestId('file-input');
    await fileInput.setInputFiles(['test-data/sample-story.txt']);
    await clickButton('Upload');

    // Start analysis
    await clickButton('Analyze Characters');
    
    // Wait for analysis to complete
    const progressBar = await getByTestId('analysis-progress');
    await expect(progressBar).toBeVisible();
    await page.waitForSelector('[data-testid="analysis-progress"]', { state: 'hidden' });

    // Verify character detection
    const characterList = await getByTestId('character-list');
    await expect(characterList).toBeVisible();
    const characters = await characterList.locator('.character-item').count();
    expect(characters).toBeGreaterThan(0);

    // Take screenshot of results
    await takeScreenshot('character-analysis-results');

    // Open character network visualization
    await clickButton('View Network');
    const network = await getByTestId('character-network');
    await expect(network).toBeVisible();

    // Verify network interactions
    const firstNode = await network.locator('.node').first();
    await firstNode.click();
    const characterDetails = await getByTestId('character-details');
    await expect(characterDetails).toBeVisible();

    // Test network controls
    await clickButton('Zoom In');
    await clickButton('Zoom Out');
    await clickButton('Reset View');

    // Save project
    await clickButton('Save Project');
    const saveNotification = await getByTestId('save-notification');
    await expect(saveNotification).toHaveText('Project saved successfully');
  });

  it('loads an existing project', async () => {
    // Open project
    await clickButton('Open Project');
    await page.click('text=Test Project');
    await waitForLoad();

    // Verify project data
    const projectTitle = await getByTestId('project-title');
    await expect(projectTitle).toHaveText('Test Project');

    // Verify character data is loaded
    const characterList = await getByTestId('character-list');
    await expect(characterList).toBeVisible();
    const characters = await characterList.locator('.character-item').count();
    expect(characters).toBeGreaterThan(0);

    // Verify network visualization
    await clickButton('View Network');
    const network = await getByTestId('character-network');
    await expect(network).toBeVisible();
  });

  it('exports project data', async () => {
    // Open project
    await clickButton('Open Project');
    await page.click('text=Test Project');
    await waitForLoad();

    // Export data
    await clickButton('Export');
    await clickButton('Export JSON');

    // Verify file download
    const download = await page.waitForEvent('download');
    const path = await download.path();
    expect(path).toBeTruthy();

    // Export visualization
    await clickButton('View Network');
    await clickButton('Export Visualization');
    const imageDownload = await page.waitForEvent('download');
    const imagePath = await imageDownload.path();
    expect(imagePath).toBeTruthy();
  });

  it('handles error states gracefully', async () => {
    // Test invalid file upload
    await clickButton('New Project');
    await fillInput('Project Name', 'Error Test');
    await clickButton('Create');

    const fileInput = await getByTestId('file-input');
    await fileInput.setInputFiles(['test-data/invalid-file.txt']);
    await clickButton('Upload');

    const errorMessage = await getByTestId('error-message');
    await expect(errorMessage).toBeVisible();
    await expect(errorMessage).toHaveText('Invalid file format');

    // Test analysis error
    await clickButton('Analyze Characters');
    const analysisError = await getByTestId('error-message');
    await expect(analysisError).toBeVisible();
    await expect(analysisError).toHaveText('Analysis failed');

    // Verify error recovery
    await clickButton('Retry');
    const progressBar = await getByTestId('analysis-progress');
    await expect(progressBar).toBeVisible();
  });

  it('maintains data persistence', async () => {
    // Create project with data
    await clickButton('New Project');
    await fillInput('Project Name', 'Persistence Test');
    await clickButton('Create');

    await fillInput('Character Name', 'Test Character');
    await fillInput('Character Description', 'A test character');
    await clickButton('Add Character');

    // Close and reopen app
    await electronApp.close();
    const newApp = await electron.launch({
      args: ['dist/electron/main.js'],
    });
    const window = await newApp.firstWindow();
    await window.goto('app://./index.html');
    await waitForLoad();

    // Verify data persistence
    await clickButton('Open Project');
    await page.click('text=Persistence Test');
    await waitForLoad();

    const characterName = await page.locator('text=Test Character').first();
    await expect(characterName).toBeVisible();

    // Cleanup
    await newApp.close();
  });
}); 