import puppeteer from 'puppeteer-extra';
import StealthPlugin from 'puppeteer-extra-plugin-stealth';
import l from '../../common/logger.js';

puppeteer.use(StealthPlugin());

const HEADLESS_MODE = process.env.BROWSER_HEADLESS === 'true' ? 'new' : false;

let browserInstance = null;
let launchPromise = null;

async function launchBrowser() {
  l.info(`Launching browser (headless: ${HEADLESS_MODE})...`);
  const browser = await puppeteer.launch({
    headless: HEADLESS_MODE,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu',
      '--window-size=1920,1080',
    ],
    defaultViewport: null,
  });

  browser.on('disconnected', () => {
    l.warn('Browser disconnected — will relaunch on next request');
    browserInstance = null;
    launchPromise = null;
  });

  l.info('Browser launched.');
  return browser;
}

export async function getBrowser() {
  if (browserInstance) return browserInstance;
  if (!launchPromise) {
    launchPromise = launchBrowser().then((browser) => {
      browserInstance = browser;
      launchPromise = null;
      return browser;
    });
  }
  return launchPromise;
}

export async function closeBrowser() {
  if (browserInstance) {
    await browserInstance.close();
    browserInstance = null;
    launchPromise = null;
  }
}
