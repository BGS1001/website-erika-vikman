// Playwright lives outside the repository: nothing is installed for the tests.
import { createRequire } from 'node:module';
import { existsSync, readdirSync } from 'node:fs';
const require = createRequire(import.meta.url), home = process.env.APPDATA || '';
const PW = require(process.env.PLAYWRIGHT_CORE || `${home}/npm/node_modules/@playwright/cli/node_modules/playwright-core`);
export const { chromium, webkit, devices } = PW;
export const launch = (o = {}) => chromium.launch({ channel: 'chrome', ...o });
// The newest WebKit build starts on this laptop; an older one crashes, so the path is given explicitly.
export function launchWebkit() {
  const dir = `${process.env.LOCALAPPDATA}/ms-playwright`, b = existsSync(dir) ? readdirSync(dir).filter(x => /^webkit-\d+$/.test(x)).sort((a, z) => z.split('-')[1] - a.split('-')[1]) : [];
  return webkit.launch({ executablePath: `${dir}/${b[0]}/Playwright.exe` });
}
