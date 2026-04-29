import './common/env.js';
import Server from './common/server.js';
import routes from './routes.js';
import l from './common/logger.js';
import { getBrowser, closeBrowser } from './utils/puppeteer/instance.js';

const app = new Server().router(routes).listen(process.env.PORT);

(async () => {
  try {
    l.info('Launching Puppeteer browser...');
    await getBrowser();
    l.info('Puppeteer browser is ready');
    process.send?.('ready');
  } catch (err) {
    l.error('Failed to launch Puppeteer:', err);
    process.exit(1);
  }
})();

process.on('SIGINT', async () => {
  l.info('SIGINT received. Shutting down...');
  await closeBrowser();
  l.info('Browser closed. Exiting.');
  process.exit(0);
});

export default app;
