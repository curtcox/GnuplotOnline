/* "Report a problem" as this app sets it up: what a report holds after real use, opened as its owner would. */
const { chromium, firefox, webkit } = require('playwright');
const assert = require('node:assert/strict');
const KIT = '../../vendor/fragment-kit-v0.12.1';
const base = process.env.FRAGMENT_KIT_BASE_URL || process.argv[2] || 'http://127.0.0.1:8000/', engine = process.env.BROWSER || 'chromium';
const PLANTED = ['plantedtitle', 'planted-file.dat', '271828', 'sk-planted1234567890abcdef', 'someone@planted.example', 'compressed=', 'doc='];
const [TITLE, FILE, DATA, KEY, EMAIL] = PLANTED;

(async () => {
  const { fakeReportsRelay } = await import(KIT + '/testing/fixtures/fake-reports-relay.mjs');
  const browser = await { chromium, firefox, webkit }[engine].launch();
  try {
    const context = await browser.newContext({ serviceWorkers: 'block' }), relay = await fakeReportsRelay(context);
    await context.route(/\/src\/core\/config\.js$/, async route => {
      const response = await route.fetch(), body = await response.text(), call = 'validateFeedbackConfig(input.feedback)';
      const problemReports = { ...relay.settings, deployments: [base] };
      await route.fulfill({ response, body: body.replace(call, `validateFeedbackConfig({ ...input.feedback, problemReports: ${JSON.stringify(problemReports)} })`) });
    });
    const page = await context.newPage(), status = text => page.waitForFunction(value => document.getElementById('status').textContent.startsWith(value), text);
    await page.goto(base); await status('Rendered in');
    // A data file and a script with an error, both the person's own.
    await page.click('#data-open'); await page.click('#file-new'); await page.fill('#file-name', FILE); await page.fill('#file-text', `1 ${DATA}`);
    await page.click('#file-save'); await page.click('[data-close="data-dialog"]');
    const source = `set title "${TITLE} ${KEY} ${EMAIL}"\nplot '${FILE}'\n${TITLE}_command`;
    await page.evaluate(src => editor.setValue(src, -1), source); await status('Check your script');
    assert.match(await page.locator('#error').innerText(), /line 3/);
    assert.equal(await page.locator('#error .fk-report-error').count(), 0, "the script's own error is not offered as a defect");
    assert.match(new URL(page.url()).search, /^\?doc=/);
    // A defect the app shows, which repeats the script and a key.
    await page.evaluate(([title, key]) => { GnuplotClient.prototype.run = async () => { throw new Error(`Lost "${title}" with api_key=${key}`); }; }, [TITLE, KEY]);
    await page.click('#render'); await status('Rendering stopped');
    await page.locator('#error .fk-report-error').click();
    const dialog = page.getByRole('dialog', { name: 'Report a problem' }), shown = await dialog.locator('pre').textContent();
    assert.deepEqual(relay.requests, [], 'nothing is sent before Send');
    await dialog.getByRole('button', { name: 'Send report' }).click();
    await page.getByRole('dialog', { name: 'Report sent' }).waitFor();
    assert.equal(relay.reports.length, 1); const [{ text, headers }] = relay.reports, report = JSON.parse(text);
    assert.equal(text, shown); assert.equal(headers.authorization, undefined);
    for (const planted of PLANTED) assert.ok(!text.includes(planted), `${planted} is in the report`);
    const steps = report.steps.map(step => step.what);
    for (const step of ['opened a plot', 'rendered a plot', 'the script had errors', 'failed']) assert.ok(steps.includes(step), step);
    assert.equal(report.errors.length, 1);
    console.log(`Problem reports passed in ${engine}.`);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exit(1); });
