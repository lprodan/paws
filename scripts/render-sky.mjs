// Saves the drawings from art/ as pictures in src/sky. Run it after changing the art, with the dev server on:
//   npm i --no-save playwright-core && node scripts/render-sky.mjs
// The browser used to draw all this live, which took over a gigabyte of memory and crashed iPhones.
import {writeFileSync} from 'node:fs';
import {chromium} from 'playwright-core';

const browser = await chromium.launch({channel: 'chrome'});
const page = await browser.newPage({viewport: {width: 1920, height: 1300}});
await page.goto(process.argv[2] ?? 'http://localhost:5173/paws/art/index.html');
await page.waitForSelector('[data-name=night-floor]');
for (const svg of await page.locator('svg[data-name]').all()) {
    const name = await svg.getAttribute('data-name');
    const png = await svg.screenshot({omitBackground: true});
    const webp = await page.evaluate(async (data) => {
        const image = await createImageBitmap(await (await fetch(data)).blob());
        const canvas = new OffscreenCanvas(image.width, image.height);
        canvas.getContext('2d').drawImage(image, 0, 0);
        const bytes = new Uint8Array(await (await canvas.convertToBlob({type: 'image/webp', quality: 0.92})).arrayBuffer());
        return btoa(bytes.reduce((text, byte) => text + String.fromCharCode(byte), ''));
    }, `data:image/png;base64,${png.toString('base64')}`);
    writeFileSync(new URL(`../src/sky/${name}.webp`, import.meta.url), Buffer.from(webp, 'base64'));
}
await browser.close();
