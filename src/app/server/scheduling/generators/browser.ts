import puppet, { Browser } from 'puppeteer';

declare global {
  var __pdfRenderingBrowser: Browser | undefined;
}

let browserUtils = {
  async createBrowser() {
    let browser = await puppet.launch({
      args: ['--no-sandbox'],
      headless: true,
    });
    global.__pdfRenderingBrowser = browser;
    return browser;
  },

  async getBrowser() {
    if (global.__pdfRenderingBrowser) return global.__pdfRenderingBrowser;
    return await this.createBrowser();
  },

  async freeBrowser() {
    if (global.__pdfRenderingBrowser) global.__pdfRenderingBrowser.close();
  },
};

export { browserUtils };
