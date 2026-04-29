module.exports = [
  {
    name: 'puppeteer-scraper-api',
    script: './server/index.js',
    args: ['start'],

    instances: process.env.PM2_INSTANCES ?? 1,
    exec_mode: process.env.PM2_EXEC_MODE ?? 'cluster',

    wait_ready: true,
    restart_delay: process.env.PM2_RESTART_DELAY ?? 0,
    autorestart: process.env.PM2_AUTO_RESTART !== 'false',
  },
];
