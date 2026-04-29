import axios from 'axios';
import l from '../../common/logger.js';

const TWO_CAPTCHA_API_KEY = process.env.TWO_CAPTCHA_API_KEY;
const TWO_CAPTCHA_CREATE_TASK_URL =
  process.env.TWO_CAPTCHA_CREATE_TASK_URL ??
  'https://api.2captcha.com/createTask';
const TWO_CAPTCHA_GET_TASK_URL =
  process.env.TWO_CAPTCHA_GET_TASK_URL ??
  'https://api.2captcha.com/getTaskResult';

async function requestCaptchaSolution(siteKey, pageUrl) {
  const response = await axios.post(
    TWO_CAPTCHA_CREATE_TASK_URL,
    {
      clientKey: TWO_CAPTCHA_API_KEY,
      task: {
        type: 'RecaptchaV2TaskProxyless',
        websiteURL: pageUrl,
        websiteKey: siteKey,
      },
    },
    { headers: { 'Content-Type': 'application/json' } }
  );

  if (response.data.errorId !== 0) {
    throw new Error(`2Captcha error: ${response.data.errorCode}`);
  }

  return response.data.taskId;
}

async function pollForCaptchaResult(taskId, retries = 20, interval = 3000) {
  for (let i = 0; i < retries; i++) {
    await new Promise((resolve) => setTimeout(resolve, interval));

    const response = await axios.post(
      TWO_CAPTCHA_GET_TASK_URL,
      { clientKey: TWO_CAPTCHA_API_KEY, taskId },
      { headers: { 'Content-Type': 'application/json' } }
    );

    if (response.data.status === 'ready') {
      return response.data.solution.gRecaptchaResponse;
    }

    if (response.data.status !== 'processing') {
      throw new Error(`2Captcha unexpected status: ${response.data.status}`);
    }
  }

  throw new Error('Captcha resolution timed out');
}

export async function solveCaptcha(siteKey, pageUrl) {
  l.info('Requesting captcha solution...');
  const taskId = await requestCaptchaSolution(siteKey, pageUrl);
  l.info(`Captcha taskId: ${taskId}`);
  const token = await pollForCaptchaResult(taskId);
  l.info('Captcha solved.');
  return token;
}
