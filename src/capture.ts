import puppeteer, { Browser, Page } from "puppeteer-core";

type Chromium = typeof import("@sparticuz/chromium");
let chromium: Chromium | undefined;

function isLambda(): boolean {
  return !!(process.env.AWS_EXECUTION_ENV || process.env.AWS_LAMBDA_FUNCTION_NAME);
}

async function loadChromium(): Promise<Chromium> {
  if (!chromium) {
    const mod = await import("@sparticuz/chromium");
    // Handle both ESM default export and direct CJS export
    chromium = ((mod as unknown as { default?: Chromium }).default ?? mod) as Chromium;
  }
  return chromium;
}

export async function captureImage(url: string, selector: string): Promise<Buffer> {
  let browser: Browser | undefined;
  let page: Page | undefined;

  let args: string[];
  let executablePath: string;

  if (isLambda()) {
    const chr = await loadChromium();
    args = chr.args;
    executablePath = await chr.executablePath();
  } else {
    args = ["--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"];
    executablePath = process.env.PUPPETEER_EXECUTABLE_PATH ?? "/usr/bin/chromium";
  }

  try {
    browser = await puppeteer.launch({ headless: true, executablePath, args });

    page = await browser.newPage();
    await page.goto(url, { waitUntil: "networkidle0", timeout: 60000 });
    await page.waitForSelector(selector, { timeout: 60000 });

    await page.addStyleTag({
      content: "nav { display: none !important; } .catfish-mb { display: none !important; } .catfish-pc { display: none !important; }",
    });

    const element = await page.$(selector);
    if (!element) throw new Error(`Element not found: ${selector}`);

    const screenshotBuffer = await element.screenshot({ type: "jpeg", quality: 100 });
    return Buffer.from(screenshotBuffer);
  } finally {
    await page?.close();
    await browser?.close();
  }
}
