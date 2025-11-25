import { Builder, By } from 'selenium-webdriver';
import chrome from 'selenium-webdriver/chrome.js';
import lighthouse from 'lighthouse';
import { writeFile } from 'fs/promises';

(async () => {

    const chromeOptions = new chrome.Options();
    chromeOptions.addArguments('--remote-debugging-port=9222');
  // Launch Chrome with remote debugging
  const driver = await new Builder()
    .forBrowser('chrome')
    .setChromeOptions(chromeOptions)
    .build();

  // Go to login page and perform login
  await driver.get('http://202.65.155.117/login');
  await driver.findElement(By.css('input[type="text"]')).sendKeys('psriikar');
  await driver.findElement(By.css('input[type="password"]')).sendKeys('srikar045');
  await driver.findElement(By.css('button[type="submit"]')).click();
  await driver.sleep(3000); // Wait for login to complete

  // List of authenticated pages to audit
  const urls = [
    'http://202.65.155.117/home',
    'http://202.65.155.117/brands/api-dashboard',
    'http://202.65.155.117/brandApi',
    'http://202.65.155.117/profile'
  ];

  // Lighthouse options
  const options = {
    port: 9222, // remote debugging port
    output: ['html', 'json'],
    onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
    formFactor: 'desktop'
  };

  // Audit each page and assert scores
  for (const url of urls) {
    const runnerResult = await lighthouse(url, options);

    // Save reports
    await writeFile(`lighthouse-report-${url.split('/').pop()}.html`, runnerResult.report[0]);
    await writeFile(`lighthouse-report-${url.split('/').pop()}.json`, runnerResult.report[1]);

    // Assert scores (example: fail if below threshold)
    const report = JSON.parse(runnerResult.report[1]);
    if (report.categories.performance.score * 100 < 80) {
      throw new Error(`Performance score too low for ${url}`);
    }
    if (report.categories.accessibility.score * 100 < 90) {
      throw new Error(`Accessibility score too low for ${url}`);
    }
    // Add more assertions as needed
  }

  await driver.quit();
  console.log('Lighthouse audits completed for all authenticated pages.');
})();