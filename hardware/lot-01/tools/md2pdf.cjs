// Usage: node md2pdf.cjs <in.html> <out.pdf>  — prints pandoc HTML to PDF with the bundled Chromium.
const { chromium } = require('playwright');
(async () => {
  const [, , input, output] = process.argv;
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('file://' + require('path').resolve(input), { waitUntil: 'load' });
  await page.pdf({ path: output, format: 'A4', printBackground: true,
    displayHeaderFooter: true, headerTemplate: '<span></span>',
    footerTemplate: '<div style="font-size:7px;width:100%;text-align:center;color:#888">LOT-01 · lot-systems.com · <span class="pageNumber"></span>/<span class="totalPages"></span></div>',
    margin: { top: '16mm', bottom: '16mm', left: '14mm', right: '14mm' } });
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
