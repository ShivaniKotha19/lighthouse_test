import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';
import { writeFile } from 'fs/promises';

(async () => {
  const chrome = await chromeLauncher.launch({chromeFlags: ['--headless']});

  const baseOptions = {
    logLevel: 'info',
    output: ['html', 'json'],
    port: chrome.port,
    onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
  };

  // Mobile report
  const mobileOptions = { ...baseOptions, formFactor: 'mobile' };
  const mobileResult = await lighthouse('https://versa-networks.com/', mobileOptions);
  await writeFile('lighthouse-report-mobile.html', mobileResult.report[0]);
  await writeFile('lighthouse-report-mobile.json', mobileResult.report[1]);

  // Desktop report
  const desktopOptions = { 
    ...baseOptions, 
    formFactor: 'desktop',
    screenEmulation: { mobile: false }
  };
  const desktopResult = await lighthouse('https://versa-networks.com/', desktopOptions);
  await writeFile('lighthouse-report-desktop.html', desktopResult.report[0]);
  await writeFile('lighthouse-report-desktop.json', desktopResult.report[1]);

  await chrome.kill();
  console.log('Mobile and desktop reports saved.');
})();