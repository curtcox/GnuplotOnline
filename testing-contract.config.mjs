export default {
  ready: 'body[data-ready="true"]', editor: '#editor', status: '#status', draftKey: 'gnuplotonline:document',
  more: '#more', share: '#share', qr: '#qr-open', tabs: ['Code', 'Preview'], example: 'damped-wave',
  kitURL: './vendor/fragment-kit-v0.12.1/src/index.js', cachePrefix: 'gnuplot-', offlineAsset: 'src/app.css',
  isWrittenURL: href => { const u = new URL(href); return u.searchParams.has('compressed') || u.searchParams.has('doc'); },
  getSource: page => page.evaluate(() => editor.getValue()),
  getDocument: page => page.evaluate(() => ({ src: editor.getValue() })),
  edit: (page, src) => page.evaluate(src => editor.setValue(src, -1), src),
  openMore: async page => { if (!await page.locator('#fk-more-drawer').isVisible()) await page.locator('#more').click(); },
  installHashBinMock: async (context, source) => context.route(/\/vendor\/hashbin-sdk-v0\.(?:4|6|7)\.0\.mjs$/, async route => { const response = await route.fetch(); await route.fulfill({ response, body: (await response.text()).replace(/\bHashBinClient\b/g, 'OriginalHashBinClient').replace('export class OriginalHashBinClient', 'class OriginalHashBinClient') + '\n' + source }); }),
  configureHashBin: async (context, clientId) => {
    await context.route('**/index.html', async route => { const response = await route.fetch(); await route.fulfill({ response, body: (await response.text()).replace(/name="hashbin-client-id" content="[^"]*"/, `name="hashbin-client-id" content="${clientId}"`) }); });
    await context.route('**/', async route => { const response = await route.fetch(); const body = await response.text(); await route.fulfill({ response, body: body.replace(/name="hashbin-client-id" content="[^"]*"/, `name="hashbin-client-id" content="${clientId}"`) }); });
  },
  // The kit's problem report test reads the document from the address' fragment, so there the app writes
  // #v1. links instead of its older query links. tests/browser/problem-reports.cjs covers those.
  configureProblemReports: async (context, settings) => {
    const patch = (url, from, to) => context.route(url, async route => {
      const response = await route.fetch(), body = await response.text();
      if (!body.includes(from)) throw new Error(`${from} is not in ${route.request().url()}`);
      await route.fulfill({ response, body: body.replace(from, to) });
    });
    await patch(/\/src\/core\/config\.js$/, 'validateFeedbackConfig(input.feedback)', `validateFeedbackConfig({ ...input.feedback, problemReports: ${JSON.stringify(settings)} })`);
    await patch('**/src/fragment-config.mjs', 'type, legacyWriter,', 'type,');
  },
  build: (page, doc, canonical = false) => page.evaluate(async ({doc,canonical}) => {
    const {urlState,config} = await import('./src/fragment-config.mjs'); return urlState.build(doc, canonical ? {url:config.canonicalOrigin}:{}).href;
  }, {doc,canonical})
};
