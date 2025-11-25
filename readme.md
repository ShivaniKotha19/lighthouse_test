The best logLevel setting depends on how much output you want:

'silent': No logs (best for clean output).
'error': Only errors.
'warn': Errors and warnings.
'info': Default, shows progress and summary info (recommended for most users).
'debug': Most verbose, includes debug details (useful for troubleshooting).
Recommendation:
Use 'info' for general usage.
Use 'error' or 'silent' for scripts or CI where you want minimal output.
Use 'debug' if you need detailed troubleshooting information.


Yes, there are several additional options you can add to Lighthouse for more control and customization:

Commonly Used Options
throttling: Customize network and CPU throttling.
throttling: {
  rttMs: 40,
  throughputKbps: 10240,
  cpuSlowdownMultiplier: 1,
  requestLatencyMs: 0,
  downloadThroughputKbps: 0,
  uploadThroughputKbps: 0
},

emulatedUserAgent: Set a custom user agent string.
emulatedUserAgent: 'your-user-agent-string'

screenEmulation: Customize screen dimensions and device scale factor.
screenEmulation: {
  width: 1200,
  height: 800,
  deviceScaleRatio: 1,
  mobile: false,
  disabled: false
}

disableStorageReset: Prevents clearing cookies/localStorage before audit.
disableStorageReset: true

maxWaitForLoad: Maximum time to wait for page load (in ms).
maxWaitForLoad: 45000

budgets: Set performance budgets.
budgets: [{ resourceSizes: [{ resourceType: 'script', budget: 100 }] }]

Example with additional options
const options = {
  logLevel: 'info',
  output: ['html', 'json'],
  port: chrome.port,
  onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo', 'pwa'],
  formFactor: 'mobile',
  throttling: { rttMs: 40, throughputKbps: 10240, cpuSlowdownMultiplier: 1 },
  disableStorageReset: true,
  maxWaitForLoad: 45000
};

You can find more options in the Lighthouse Node API docs.
https://github.com/GoogleChrome/lighthouse/tree/main/docs

Add only those options that fit your use case!


login case

To audit authenticated pages, you need to:

Automate login (using Puppeteer).
Reuse the browser session for Lighthouse.
Here’s how you can do it:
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
    port: 9222, // give port of puppeteer
    output: ['html', 'json'],
    onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
    formFactor: 'mobile',
  };
  const runnerResult = await lighthouse('https://your-logged-in-page.com', options);

  await writeFile('lighthouse-report.html', runnerResult.report[0]);
  await writeFile('lighthouse-report.json', runnerResult.report[1]);

  await browser.close();
})();

Key points:

Puppeteer handles login and session.
Lighthouse connects to the same browser via the port option.
This way, Lighthouse audits the page as an authenticated user.
Summary:
Your current code does not pass a logged-in session.
You need Puppeteer (or similar) to automate login and share the session with Lighthouse.

after login does lighthouse does score only home page or will it go to all pages

After login, Lighthouse only audits the specific URL you provide (in your code: 'https://your-logged-in-page.com').
It does not automatically crawl or audit all pages of the site.

If you want to audit multiple pages:

You must run Lighthouse separately for each page URL after login.
You can loop through an array of URLs and generate reports for each.
Example:
const urls = [
  'https://your-logged-in-page.com/home',
  'https://your-logged-in-page.com/dashboard',
  'https://your-logged-in-page.com/profile'
];

for (const url of urls) {
  const runnerResult = await lighthouse(url, options);
  // Save reports for each page
}

Summary:
Lighthouse audits only the URL you specify.
To audit more pages, run Lighthouse for each desired page after login.