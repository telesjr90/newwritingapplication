"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const jest_image_snapshot_1 = require("jest-image-snapshot");
const puppeteer_1 = __importDefault(require("puppeteer"));
const logging_1 = require("../../../services/logging");
expect.extend({ toMatchImageSnapshot: jest_image_snapshot_1.toMatchImageSnapshot });
describe('LogViewer Visual Regression', () => {
    let browser;
    let page;
    beforeAll(async () => {
        browser = await puppeteer_1.default.launch();
        page = await browser.newPage();
    });
    afterAll(async () => {
        await browser.close();
    });
    beforeEach(async () => {
        await page.setViewport({ width: 1280, height: 800 });
        await page.evaluate(() => {
            document.documentElement.classList.remove('dark');
        });
    });
    it('matches default view snapshot', async () => {
        await page.setContent(`
      <div id="root">
        <div>
          <div id="log-viewer"></div>
          <div id="trend-chart"></div>
        </div>
      </div>
    `);
        const image = await page.screenshot();
        expect(image).toMatchImageSnapshot();
    });
    it('matches filtered view snapshot', async () => {
        await page.select('select[name="level"]', logging_1.LogLevel.ERROR);
        const image = await page.screenshot();
        expect(image).toMatchImageSnapshot();
    });
    it('matches dark mode snapshot', async () => {
        await page.evaluate(() => {
            document.documentElement.classList.add('dark');
        });
        const image = await page.screenshot();
        expect(image).toMatchImageSnapshot();
    });
    it('matches mobile view snapshot', async () => {
        await page.setViewport({ width: 375, height: 667 });
        const image = await page.screenshot();
        expect(image).toMatchImageSnapshot();
    });
    it('matches loading state snapshot', async () => {
        await page.evaluate(() => {
            window.dispatchEvent(new Event('loading'));
        });
        const image = await page.screenshot();
        expect(image).toMatchImageSnapshot();
    });
    it('matches error state snapshot', async () => {
        await page.evaluate(() => {
            window.dispatchEvent(new Event('error'));
        });
        const image = await page.screenshot();
        expect(image).toMatchImageSnapshot();
    });
    it('matches empty state snapshot', async () => {
        await page.evaluate(() => {
            window.mockLogs = [];
        });
        const image = await page.screenshot();
        expect(image).toMatchImageSnapshot();
    });
    it('matches hover state on log entries', async () => {
        await page.hover('.log-entry');
        const image = await page.screenshot();
        expect(image).toMatchImageSnapshot();
    });
    it('matches expanded log detail view', async () => {
        await page.click('.log-entry');
        const image = await page.screenshot();
        expect(image).toMatchImageSnapshot();
    });
    describe('Responsive Design', () => {
        const viewports = [
            { width: 320, height: 568 }, // iPhone SE
            { width: 768, height: 1024 }, // iPad
            { width: 1024, height: 768 }, // iPad landscape
            { width: 1440, height: 900 }, // Desktop
        ];
        viewports.forEach(({ width, height }) => {
            it(`matches ${width}x${height} viewport snapshot`, async () => {
                await page.setViewport({ width, height });
                const image = await page.screenshot({ fullPage: true });
                expect(image).toMatchImageSnapshot();
            });
        });
    });
});
