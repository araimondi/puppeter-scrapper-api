import { withPage } from '../../../utils/puppeteer/withPage.js';
import l from '../../../common/logger.js';

export async function scrapeTitle(url) {
  return withPage(async (page) => {
    l.info(`Navigating to ${url}`);
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    const title = await page.title();
    l.info(`Got title: "${title}"`);
    return { url, title };
  });
}
