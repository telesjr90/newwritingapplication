// File moved from e2e/setup.ts to /tests/e2e/setup.ts
import { Browser, Page, chromium, _electron as electron } from 'playwright';
import { ElectronApplication } from 'playwright-core';

declare global {
  namespace jest {
    interface Matchers<R> {
      toBeVisible(): R;
      toHaveText(text: string): R;
    }
  }
}

let electronApp: ElectronApplication;
let browser: Browser;
let page: Page;

beforeAll(async () => {
  // Launch Electron app
  electronApp = await electron.launch({
    args: ['dist/electron/main.js'],
  });

  // Launch browser for web tests
  browser = await chromium.launch();
});

beforeEach(async () => {
  // Create new page for each test
  page = await browser.newPage();
});

afterEach(async () => {
  // Close page after each test
  await page.close();
});

afterAll(async () => {
  // Close browser and Electron app
  await browser.close();
  await electronApp.close();
});

// Custom matchers
expect.extend({
  async toBeVisible(element: any) {
    try {
      await element.waitForElementState('visible', { timeout: 5000 });
      return {
        message: () => 'Element is visible',
        pass: true,
      };
    } catch (error) {
      return {
        message: () => 'Element is not visible',
        pass: false,
      };
    }
  },
  async toHaveText(element: any, text: string) {
    try {
      const elementText = await element.textContent();
      const pass = elementText.includes(text);
      return {
        message: () =>
          pass
            ? `Element has text "${text}"`
            : `Expected element to have text "${text}" but found "${elementText}"`,
        pass,
      };
    } catch (error) {
      return {
        message: () => `Failed to get element text: ${error.message}`,
        pass: false,
      };
    }
  },
});

// Helper functions
export async function waitForLoad() {
  await page.waitForLoadState('networkidle');
}

export async function clickButton(text: string) {
  await page.click(`button:has-text("${text}")`);
}

export async function fillInput(label: string, value: string) {
  await page.fill(`[aria-label="${label}"]`, value);
}

export async function getByTestId(testId: string) {
  return page.locator(`[data-testid="${testId}"]`);
}

export async function getElectronWindow() {
  const window = await electronApp.firstWindow();
  return window;
}

export async function takeScreenshot(name: string) {
  await page.screenshot({
    path: `./reports/screenshots/${name}.png`,
    fullPage: true,
  });
}

export { electronApp, page };
