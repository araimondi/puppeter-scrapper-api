import PQueue from 'p-queue';
import { getBrowser } from './instance.js';

const PAGE_CONCURRENCY = parseInt(process.env.PAGE_CONCURRENCY, 10) || 5;
const queue = new PQueue({ concurrency: PAGE_CONCURRENCY });

export function withPage(fn) {
  return queue.add(async () => {
    const browser = await getBrowser();
    const page = await browser.newPage();
    try {
      return await fn(page);
    } finally {
      await page.close();
    }
  });
}
