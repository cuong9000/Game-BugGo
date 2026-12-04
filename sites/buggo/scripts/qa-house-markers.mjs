import {chromium} from '../.taste-skill/playwright-core/index.mjs';
import {mkdir} from 'node:fs/promises';

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true
});
try {
  const page = await browser.newPage({viewport: {width: 1263, height: 803}, reducedMotion: 'reduce'});
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('http://127.0.0.1:4173/', {waitUntil: 'networkidle'});
  const surface = page.locator('[data-house-surface]');
  await page.waitForFunction(() => document.querySelector('.hub-stage')?.dataset.houseState === 'WELCOME_GATE');
  await surface.focus();
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => document.querySelector('.hub-stage')?.dataset.houseState === 'HOUSE_OVERVIEW');
  await mkdir('reports/ants', {recursive: true});
  await page.screenshot({path: 'reports/ants/house-markers.png'});
  await page.mouse.click(766, 463);
  await page.locator('[data-ant=start]').waitFor({timeout: 10000});
  await page.locator('.hub-home').click();
  await page.waitForFunction(() => document.querySelector('.hub-stage')?.dataset.houseState === 'HOUSE_OVERVIEW');
  await page.mouse.click(568, 575);
  await page.locator('[data-arena-action=start]').waitFor({timeout: 10000});
  const mobile = await browser.newPage({viewport: {width: 390, height: 844}, isMobile: true, hasTouch: true, reducedMotion: 'reduce'});
  mobile.on('pageerror', error => errors.push(error.message));
  await mobile.goto('http://127.0.0.1:4173/', {waitUntil: 'networkidle'});
  const mobileSurface = mobile.locator('[data-house-surface]');
  await mobile.waitForFunction(() => document.querySelector('.hub-stage')?.dataset.houseState === 'WELCOME_GATE');
  await mobileSurface.focus();
  await mobile.keyboard.press('Enter');
  await mobile.waitForFunction(() => document.querySelector('.hub-stage')?.dataset.houseState === 'HOUSE_OVERVIEW');
  await mobile.screenshot({path: 'reports/ants/house-markers-mobile.png'});
  await mobile.touchscreen.tap(273, 440);
  await mobile.locator('[data-ant=start]').waitFor({timeout: 10000});
  console.log(JSON.stringify({desktopAntMarkerOpenedGame: true, mobileAntMarkerOpenedGame: true,
    geckoMarkerOpenedGame: true, errors}));
  if (errors.length) process.exitCode = 1;
} finally {
  await browser.close();
}
