// const lighthouse = require('lighthouse');
// const chromeLauncher = require('chrome-launcher');
import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';
import { writeFile } from 'fs/promises';
(async () => {
  // Launch a headless Chrome instance
  const chrome = await chromeLauncher.launch({chromeFlags: ['--headless']});

  // Define Lighthouse options
const options = {
  logLevel: 'info',
  output: ['html', 'json'], // generates both HTML and JSON reports
  port: chrome.port,
  onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
  formFactor: 'mobile',
};

  // Run Lighthouse audit
  const runnerResult = await lighthouse('https://versa-networks.com/', options);

  // Extract and use the results
  const report = JSON.parse(runnerResult.report[1]);
  const summary = `
Audit completed for URL: ${report.finalUrl}
Performance score: ${report.categories.performance.score * 100}
Accessibility score: ${report.categories.accessibility.score * 100}
`;
  await writeFile('lighthouse-summary.txt', summary);

  console.log('Reports saved as lighthouse-report.json and lighthouse-summary.txt');
  await writeFile('lighthouse-full.json', JSON.stringify(runnerResult, null, 2));

  // Save HTML report
await writeFile('lighthouse-report.html', runnerResult.report[0]); // HTML
// Save JSON report
await writeFile('lighthouse-report.json', runnerResult.report[1]); // JSON

  console.log('Audit completed for URL:', report.finalUrl);
  console.log('Performance score:', report.categories.performance.score * 100);
  console.log('Accessibility score:', report.categories.accessibility.score * 100);

  // Kill the Chrome instance
  await chrome.kill();
})();