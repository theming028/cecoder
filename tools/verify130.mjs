/* 第 130 轮验收：
   ① 专注态悬停浮层的滑出 / 收回提速（.22s → .16s，离开后的收回延迟 220 → 160ms）；
   ② UI 设计页 ug-card 的「页面类型 → 页面宽度」依赖：网页端 / 手机端都没勾时，
      「选择页面宽度」整组置灰禁用（radio 真正 disabled + 组 opacity .45），任一勾上即恢复。 */
import puppeteer from 'puppeteer-core';

const BASE = (process.env.CECODER_ROOT || process.cwd()).replace(/\\/g, '/');
const EXE = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
let pass = 0, fail = 0;
const ok = (label, cond, detail) => {
  if (cond) { pass++; console.log('  ok   ' + label); }
  else { fail++; console.log('  FAIL ' + label + (detail ? '  << ' + detail : '')); }
};
const wait = ms => new Promise(r => setTimeout(r, ms));

const b = await puppeteer.launch({ executablePath: EXE, headless: 'new', args: ['--force-device-scale-factor=1', '--enable-unsafe-swiftshader'] });
const h = await b.newPage();
const errs = [];
h.on('pageerror', e => errs.push(e.message));
h.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });

/* ---------- A 浮层提速 ---------- */
await h.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
await h.goto('file:///' + BASE + '/cecoder-task.html?id=0', { waitUntil: 'load' });
await wait(1200);
await h.click('#tkFocus');
await wait(600);
const T = await h.evaluate(() => getComputedStyle(document.getElementById('wsDrawer')).transition);
ok('A1 浮层宽度过渡 = .16s（原来 .22s）', /width 0\.16s/.test(T), T.slice(0, 90));
ok('A2 不与常规抽屉的 .26s 混用（专注态覆盖生效）', !/width 0\.26s/.test(T), T.slice(0, 90));

const c = await h.evaluate(() => { const r = document.querySelector('.menu-btn').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
await h.mouse.move(c.x, c.y);
await wait(90);
const mid = await h.evaluate(() => Math.round(document.getElementById('wsDrawer').getBoundingClientRect().width));
ok('A3 90ms 时已滑出大半（> 150px）', mid > 150, String(mid));
await wait(300);
/* 第 150 轮：左栏默认宽度改成最小可拖宽度 300 */
ok('A4 260ms 内完全展开到 300',
  (await h.evaluate(() => Math.round(document.getElementById('wsDrawer').getBoundingClientRect().width))) === 300);
await h.mouse.move(900, 760);
await wait(420);
ok('A5 离开后 420ms 内收回（延迟 160 + 滑动 160）',
  (await h.evaluate(() => Math.round(document.getElementById('wsDrawer').getBoundingClientRect().width))) === 0);

/* ---------- B 已移交 ----------
   第 130 轮曾在这里校验「页面类型 → 页面宽度」的依赖；第 131 轮按新稿把「生成设置」整块换成了
   「页面分辨率」两行（每行自带 checkbox + 分辨率），相关断言已迁到 verify131 的 B 组。 */

ok('E1 全程无 JS 报错', errs.length === 0, JSON.stringify(errs.slice(0, 3)));

await b.close();
console.log(`\n${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
