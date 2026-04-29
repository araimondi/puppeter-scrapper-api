import { getBrowser } from '../../../utils/puppeteer/instance.js';
import l from '../../../common/logger.js';

export async function scrapeTitle(url) {
  const browser = await getBrowser();
  const page = await browser.newPage();

  try {
    l.info(`Navigating to ${url}`);
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });

    const title = await page.title();
    l.info(`Got title: "${title}"`);

    return { url, title };
  } finally {
    await page.close();
  }
}
