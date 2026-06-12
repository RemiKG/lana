// offline-test.js — proves the demo survives the AI being unreachable (stage
// wifi death): blocks all lana-brain requests, types a question, and expects
// the canned fallback to answer. Run: node tools/offline-test.js
const fs = require('fs');
const path = require('path');
const puppeteer = require(path.join(__dirname, '..', 'node_modules', 'puppeteer-core'));
const CHROME = [
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
].find(p => fs.existsSync(p));

(async () => {
  const b = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox'] });
  const p = await b.newPage();
  await p.setRequestInterception(true);
  p.on('request', r => r.url().includes('lana-brain') ? r.abort() : r.continue()); // kill the AI
  await p.goto('http://localhost:4178/?fresh', { waitUntil: 'networkidle2' });
  await p.waitForSelector('.entry.send', { timeout: 9000 });
  await p.click('.entry.send');
  await p.waitForSelector('.wa-foot .inp input', { timeout: 9000 });
  await new Promise(r => setTimeout(r, 500));
  await p.click('.wa-foot .inp input');
  await p.keyboard.type('what is the fee for sending?', { delay: 5 });
  await p.keyboard.press('Enter');
  const t0 = Date.now();
  await p.waitForFunction(
    () => [...document.querySelectorAll('.msg.in')].some(x => !x.querySelector('.typing-dots')),
    { timeout: 15000 });
  console.log('OFFLINE FALLBACK OK — reply in', ((Date.now() - t0) / 1000).toFixed(1) + 's (no hang, no error)');
  await b.close();
})().catch(e => { console.error('OFFLINE TEST FAILED:', e.message.split('\n')[0]); process.exit(1); });
