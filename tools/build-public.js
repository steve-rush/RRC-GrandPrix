#!/usr/bin/env node
/*
 * Rebuilds the public standings page (docs/index.html) from a snapshot of the
 * Grand Prix app's data, using the app's own publicPageHTML() so the output
 * matches the "Copy public standings page" button exactly.
 *
 * Usage: node tools/build-public.js <data.json or folder> [out=docs/index.html]
 *
 * data.json: {settings, members:[[id,data],...], events:[...], results:[...]}
 * (the same shape the app keeps in localStorage). Never commit this file:
 * it holds full names, ages and times.
 *
 * Prints "updated" (file written) or "unchanged" (only the timestamp differs).
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const [dataPath, outArg] = process.argv.slice(2);
if (!dataPath) { console.error('Usage: node tools/build-public.js <data.json> [out]'); process.exit(2); }
const out = path.resolve(outArg || path.join(root, 'docs/index.html'));

/* <data> is either a snapshot JSON file, or a folder with one entry per collection
   (gp, members, events, results) in either of these forms:
   - <collection>.jsonl: the db_list document lines ({"id","data",...}) copied as-is;
   - <collection>/<id>.json: one file per document holding just its data, as the
     ArtifactData tool's list action saves them with out_dir set to the folder. */
function loadData(p) {
  if (!fs.statSync(p).isDirectory()) return JSON.parse(fs.readFileSync(p, 'utf8'));
  const read = col => {
    const f = path.join(p, col + '.jsonl');
    if (fs.existsSync(f)) {
      return fs.readFileSync(f, 'utf8').split('\n').map(l => l.trim()).filter(Boolean)
        .map(l => JSON.parse(l)).filter(d => d.data).map(d => [d.id, d.data]);
    }
    const d = path.join(p, col);
    if (fs.existsSync(d) && fs.statSync(d).isDirectory()) {
      return fs.readdirSync(d).filter(n => n.endsWith('.json')).sort()
        .map(n => [n.slice(0, -5), JSON.parse(fs.readFileSync(path.join(d, n), 'utf8'))]);
    }
    throw new Error(`Missing ${f} or ${d}/`);
  };
  const gp = read('gp').find(([id]) => id === 'settings');
  return { settings: gp ? gp[1] : null, members: read('members'), events: read('events'), results: read('results') };
}
let data;
try { data = loadData(dataPath); } catch (e) { console.error(e.message); process.exit(1); }
for (const k of ['members', 'events', 'results']) {
  if (!Array.isArray(data[k])) { console.error(`Snapshot is missing "${k}" (expected [[id,data],...]).`); process.exit(1); }
}
if (!data.settings) { console.error('Snapshot has no settings.'); process.exit(1); }
if (!data.members.length || !data.results.length) {
  console.error(`Snapshot looks empty (${data.members.length} members, ${data.results.length} results); refusing to publish.`);
  process.exit(1);
}

const stripStamp = html => html.replace(/ · updated [^<]*<\/div><\/footer>/, '</div></footer>');

(async () => {
  const browser = await chromium.launch();
  try {
    const ctx = await browser.newContext({ timezoneId: 'Europe/London', locale: 'en-GB' });
    await ctx.addInitScript(snap => {
      try { localStorage.setItem('rrc-gp-local-v1', snap); } catch (e) {}
    }, JSON.stringify(data));
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    // The app's code sits in a block scope, so serve it from a stand-in origin with one
    // line added before start-up that exposes what this script needs.
    const HOOK = 'route();connect();';
    const app = fs.readFileSync(path.join(root, 'app/index.html'), 'utf8');
    if (app.split(HOOK).length !== 2) throw new Error(`Could not find "${HOOK}" once in app/index.html`);
    const patched = app.replace(HOOK, 'window.__rrc={S,compute,publicPageHTML};' + HOOK);
    await page.route('http://rrc-gp.local/**', route => {
      const name = new URL(route.request().url()).pathname.slice(1) || 'index.html';
      if (name === 'index.html') return route.fulfill({ contentType: 'text/html; charset=utf-8', body: patched });
      const f = path.join(root, 'app', path.basename(name));
      if (!fs.existsSync(f)) return route.fulfill({ status: 404, body: '' });
      route.fulfill({ path: f });
    });
    await page.goto('http://rrc-gp.local/index.html');
    await page.waitForFunction(() => window.__rrc && window.__rrc.S.live, null, { timeout: 30000 });
    const html = await page.evaluate(() => {
      const { S, compute, publicPageHTML } = window.__rrc;
      if (S.members.size === 0 || S.results.size === 0) throw new Error('App did not load the snapshot');
      return publicPageHTML(compute());
    });
    if (errors.length) throw new Error('Page errors: ' + errors.join('; '));

    const old = fs.existsSync(out) ? fs.readFileSync(out, 'utf8') : '';
    if (old && stripStamp(old) === stripStamp(html)) { console.log('unchanged'); return; }
    fs.writeFileSync(out, html);
    console.log('updated');
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e.message || e); process.exit(1); });
