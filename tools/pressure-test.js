// pressure-test.js — click-drives every surface like a nervous stranger would:
// free-typed messages, every nav path, sheets, toggles. Fails loudly on any
// dead-end, hang, or page error. Run:  node tools/pressure-test.js
const fs = require('fs');
const path = require('path');
const puppeteer = require(path.join(__dirname, '..', 'node_modules', 'puppeteer-core'));

const BASE = process.env.BASE || 'http://localhost:4178';
const CHROME = [
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].find(p => fs.existsSync(p));

const results = [];
const errors = [];
function pass(name) { results.push(['PASS', name]); console.log('  ✓', name); }
function fail(name, why) { results.push(['FAIL', name + (why ? ` — ${why}` : '')]); console.log('  ✗', name, why || ''); }

(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME, headless: 'new',
    args: ['--no-sandbox', '--window-size=1400,1000'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1400, height: 1000 });
  page.on('pageerror', e => errors.push('PAGEERROR: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('CONSOLE: ' + m.text()); });

  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const el = (sel, t = 9000) => page.waitForSelector(sel, { timeout: t });
  const gone = async (sel) => !(await page.$(sel));
  // wait until an incoming bubble WITHOUT typing dots exists beyond `min` count
  const replyBeyond = (min, t = 14000) => page.waitForFunction((m) => {
    const ins = [...document.querySelectorAll('.msg.in')].filter(x => !x.querySelector('.typing-dots'));
    return ins.length > m;
  }, { timeout: t }, min);
  const countIn = () => page.evaluate(() =>
    [...document.querySelectorAll('.msg.in')].filter(x => !x.querySelector('.typing-dots')).length);
  const type = async (text) => {
    await el('.wa-foot .inp input');
    await page.click('.wa-foot .inp input');
    await page.keyboard.type(text, { delay: 8 });
    await page.keyboard.press('Enter');
  };

  try {
    // ---------- fresh boot ----------
    await page.goto(`${BASE}/?fresh`, { waitUntil: 'networkidle2' });
    await el('.s-home'); pass('boot + ?fresh reset lands on home');

    // ---------- My Lana dead-end fix ----------
    await page.click('[data-go="mi-lana"]'); await el('.s-bal'); await sleep(450);
    if (await page.$('.s-bal [data-back]')) pass('My Lana has a back button');
    else fail('My Lana has a back button', 'missing');
    await page.click('.s-bal [data-back]'); await el('.s-home'); await sleep(400);
    pass('My Lana back returns home');

    // ---------- Rosa chat: free text (AI or fallback — must answer, never hang) ----------
    await page.click('.entry.send'); await el('.wa-foot .inp input'); await sleep(500);
    let n = await countIn();
    await type('how much does it cost to send money?');
    await replyBeyond(n); pass('Rosa answers a free-typed question (no hang)');

    // deterministic amount path
    n = await countIn();
    await type('send 1,234 to my mom');
    await el('.ibtns .ibtn'); pass('Typed custom amount → confirm card');
    await page.click('.ibtns .ibtn'); await el('.receipt', 9000); pass('Confirm & pay → receipt');
    await sleep(2600);
    const cta = await page.$('.demo-cta');
    if (cta) { await cta.click(); pass('Bridge to Carmen works'); } else fail('Bridge to Carmen works', 'no CTA');

    // ---------- Carmen chat ----------
    await el('.suggest .sg', 12000); await sleep(800);
    n = await countIn();
    await type('is my money safe with you?');
    await replyBeyond(n); pass('Carmen answers a free-typed question (no hang)');

    // ask about dollars twice (duplicate-card guard), then the buttons must still work
    n = await countIn();
    await type('what are digital dollars?');
    await replyBeyond(n); await sleep(1400);
    // choose "Yes, half" on the LATEST card (the offer card, not the older Oxxo/Save card)
    const cards = await page.$$('.ibtns');
    const lastCard = cards[cards.length - 1];
    const btns = lastCard ? await lastCard.$$('.ibtn') : [];
    if (btns.length) { await btns[0].click(); pass('Offer buttons clickable after free chat'); }
    else fail('Offer buttons clickable after free chat', 'no buttons');
    await el('.codechip', 12000); pass('Split + OXXO voucher renders');
    await sleep(1200);

    // month later
    const sg2 = await page.$('.suggest .sg');
    if (sg2) { await sg2.click(); await el('.timehop', 12000); pass('One month later → aha'); }
    else fail('One month later → aha', 'no suggestion chip');
    await sleep(2200);
    const cta2 = await page.$('.demo-cta');
    if (cta2) { await cta2.click(); await el('.s-bal'); pass('Open My Lana from chat'); }
    else fail('Open My Lana from chat', 'no CTA');

    // ---------- My Lana sheets ----------
    await sleep(900);
    await page.click('[data-act="withdraw"]'); await el('.sheet .sbtn'); pass('Withdraw sheet opens');
    await page.click('.sheet .sbtn'); await el('.sheet .codechip'); pass('Withdraw generates OXXO code');
    await page.click('.sheet .sbtn'); await sleep(600);
    if (await gone('.sheet-back')) pass('Withdraw sheet closes cleanly');
    else fail('Withdraw sheet closes cleanly');

    // dead "See all" now responds
    const see = await page.$('.see');
    if (see) { await see.click(); await el('.toast', 4000); pass('"See all" responds (toast)'); }

    // ---------- Settings: language round-trip + back ----------
    await page.click('.s-bal .gear'); await el('.s-set'); await sleep(500);
    await page.click('[data-seg="__lang"] span[data-v="es"]'); await sleep(500);
    let title = await page.$eval('.s-set [data-title]', e => e.textContent);
    if (title === 'Ajustes') pass('Language → Español live-switches'); else fail('Language → Español live-switches', title);
    await page.click('[data-seg="__lang"] span[data-v="en"]'); await sleep(500);
    title = await page.$eval('.s-set [data-title]', e => e.textContent);
    if (title === 'Settings') pass('Language → English round-trip'); else fail('Language → English round-trip', title);
    await page.click('.s-set [data-back]'); await el('.s-bal'); pass('Settings back works');

    // ---------- Transparency + Receipt backs ----------
    await page.evaluate(() => { location.hash = '#/transparencia'; }); await el('.s-tr'); await sleep(450);
    await page.click('.s-tr [data-back]'); await sleep(450); pass('Transparency back works');
    await page.evaluate(() => { location.hash = '#/comprobante'; }); await el('.s-cmp'); await sleep(450);
    await page.click('.s-cmp [data-back]'); await sleep(450); pass('Receipt back works');

    // ---------- Rosa in Spanish (i18n + free text) ----------
    await page.evaluate(() => { location.hash = '#/ajustes'; }); await el('.s-set'); await sleep(450);
    await page.click('[data-seg="__lang"] span[data-v="es"]'); await sleep(400);
    await page.evaluate(() => { location.hash = '#/rosa'; }); await el('.wa-foot .inp input'); await sleep(500);
    n = await countIn();
    await type('manda quinientos a mi mamá');
    await el('.ibtns .ibtn', 12000); pass('Spanish word-amount ("quinientos") → confirm card');
  } catch (e) {
    fail('(test run aborted)', e.message.split('\n')[0]);
  }

  await browser.close();
  const fails = results.filter(r => r[0] === 'FAIL');
  console.log(`\n==== ${results.length - fails.length}/${results.length} passed ====`);
  if (errors.length) { console.log('\nPage errors:'); errors.slice(0, 10).forEach(e => console.log(' ', e)); }
  process.exit(fails.length || errors.length ? 1 : 0);
})();
