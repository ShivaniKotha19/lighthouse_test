import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';
import { writeFile } from 'fs/promises';

(async () => {
  const chrome = await chromeLauncher.launch({chromeFlags: ['--headless']});
  // Use it if you want CrUX data; otherwise, you don’t need to add it for standard Lighthouse audits.
  const baseOptions = {
    logLevel: 'info',
    output: ['html', 'json'],
    port: chrome.port,
    plugins: ['lighthouse-plugin-crux'],
    onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
  };

  // Advanced Mobile emulation (custom viewport, device scale, UA)
  const mobileOptions = {
    ...baseOptions,
    formFactor: 'mobile',
    screenEmulation: {
      width: 375,
      height: 667,
      deviceScaleRatio: 2,
      mobile: true,
      disabled: false
    },
    emulatedUserAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/14.0 Mobile/15A372 Safari/604.1'
  };
  const mobileResult = await lighthouse('https://versa-networks.com/', mobileOptions);
  await writeFile('lighthouse-report-mobile.html', mobileResult.report[0]);
  await writeFile('lighthouse-report-mobile.json', mobileResult.report[1]);

  // Advanced Desktop emulation (custom viewport, device scale, UA)
  const desktopOptions = {
    ...baseOptions,
    formFactor: 'desktop',
    screenEmulation: {
      width: 1350,
      height: 940,
      deviceScaleRatio: 1,
      mobile: false,
      disabled: false
    },
    emulatedUserAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36'
  };
  const desktopResult = await lighthouse('https://versa-networks.com/', desktopOptions);
  await writeFile('lighthouse-report-desktop.html', desktopResult.report[0]);
  await writeFile('lighthouse-report-desktop.json', desktopResult.report[1]);

  // Example: If running on a real device or using external emulation, disable Lighthouse emulation
  // const noEmulationOptions = {
  //   ...baseOptions,
  //   formFactor: 'mobile',
  //   screenEmulation: { disabled: true },
  //   emulatedUserAgent: false
  // };
  // const noEmuResult = await lighthouse('https://versa-networks.com/', noEmulationOptions);

  await chrome.kill();
  console.log('Mobile and desktop reports saved with advanced emulation.');
})();