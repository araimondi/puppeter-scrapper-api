import l from '../../common/logger.js';

export function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function clickElement(page, selector, description) {
  const element = await page.waitForSelector(selector, { timeout: 15000 });
  await element.click();
  l.info(`Clicked ${description}`);
}

export async function typeInInput(page, selector, text, description) {
  const input = await page.waitForSelector(selector, { timeout: 15000 });
  await input.click({ clickCount: 3 });
  await page.keyboard.press('Backspace');
  await input.type(text);
  l.info(`Typed in ${description}`);
}
