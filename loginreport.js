import puppeteer from 'puppeteer';
import lighthouse from 'lighthouse';
import { writeFile } from 'fs/promises';

(async () => {
  // Launch Puppeteer with remote debugging
  const browser = await puppeteer.launch({ headless: true, args: ['--remote-debugging-port=9222'] });
  const page = await browser.newPage();

  // Perform login
  await page.goto('https://your-login-page.com');
  await page.type('#username', 'yourUsername');
  await page.type('#password', 'yourPassword');
  await page.click('#loginButton');
  await page.waitForNavigation();

  // Now run Lighthouse using the same browser session
  const options = {
    port: 9222,
    output: ['html', 'json'],
    onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
    formFactor: 'mobile',
  };
  const runnerResult = await lighthouse('https://your-logged-in-page.com', options);

  await writeFile('lighthouse-report.html', runnerResult.report[0]);
  await writeFile('lighthouse-report.json', runnerResult.report[1]);

  await browser.close();
})();