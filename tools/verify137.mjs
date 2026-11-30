/* 第 137 轮验收（用户重点）：专注模式在「从左栏切任务卡」之后仍然保持
   ① 同页换卡（任务页 → 任务页）：body 仍是 is-focus，浮层自动收回，按钮文案是「退出专注模式」
   ② 跨页换卡（UI 设计页 → 任务页）：整页跳转后依然是专注态（首帧就有 is-focus，不是先开后收）
   ③ 记忆只对 task / ui 页面生效：首页即便带着记忆也不进专注
   ④ 退出专注：清掉记忆，并把进专注前开着的左栏还原回来 */
const BASE = (process.env.CECODER_ROOT || process.cwd()).replace(/\\/g, '/');
import puppeteer from 'puppeteer-core';

const b = await puppeteer.launch({ executablePath: (process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe'), headless: 'new', args: ['--force-device-scale-factor=1'] });
let pass = 0; const fail = [];
const ok = (n, c, x) => { if (c) pass++; else fail.push(n + (x !== undefined ? ' ← ' + x : '')); };
const wait = ms => new Promise(r => setTimeout(r, ms));

const p = await b.newPage(); p.__e = [];
p.on('pageerror', e => p.__e.push('pageerror: ' + e.message));
p.on('console', m => { if (m.type() === 'error') p.__e.push('console: ' + m.text()); });
await p.setViewport({ width: 1600, height: 1000 });

const url = (f, q) => 'file:///' + BASE + '/' + f + (q ? '?' + q : '');
const state = () => p.evaluate(() => ({
  focus: document.body.classList.contains('is-focus'),
  pressed: document.getElementById('tkFocus') ? document.getElementById('tkFocus').getAttribute('aria-pressed') : null,
  label: (document.querySelector('#tkFocus .tk-focus-txt') || {}).textContent || null,
  poke: document.querySelector('.ws-drawer').classList.contains('is-peek'),
  wopen: document.querySelector('.ws-drawer').classList.contains('is-open'),
  store: localStorage.getItem('cecoder.focus'),
  page: document.body.getAttribute('data-page'),
  qs: location.search,
}));

/* ---------- A 同页换卡 ---------- */
await p.goto(url('cecoder-task.html', 'id=0'), { waitUntil: 'load' });
await p.evaluate(() => localStorage.clear());
await p.reload({ waitUntil: 'load' });
await wait(500);
await p.evaluate(() => document.getElementById('tkFocus').click());
await wait(320);
const A0 = await state();
ok('A0 进专注：body.is-focus、按钮按压、记忆=1', A0.focus && A0.pressed === 'true' && A0.store === '1', JSON.stringify(A0));

/* 专注态下点 menu-btn 把浮层锁开（真机上是悬停滑出，这里用锁开更稳定），再点第二张卡（无 data-goto，走同页换卡） */
await p.evaluate(() => document.querySelector('.menu-btn').click()); await wait(320);
const A1 = await p.evaluate(() => document.querySelector('.ws-drawer').classList.contains('is-peek'));
await p.evaluate(() => document.querySelectorAll('#wdViewTask .wd-card')[1].click());
await wait(420);
const A2 = await state();
ok('A1 专注态下点 menu-btn 能把左栏浮出来', A1 === true, String(A1));
ok('A2 同页换卡后仍在专注：is-focus 不丢、浮层收回、按钮仍是「退出专注模式」',
  A2.focus === true && A2.poke === false && A2.pressed === 'true' && A2.label === '退出专注模式' && /[?&]id=1/.test(A2.qs),
  JSON.stringify(A2));

/* ---------- B 整页跳转（UI 设计页 → 任务页） ---------- */
const B0 = await p.evaluate(() => {
  document.querySelectorAll('#wdViewTask .wd-card')[0].click();   /* data-goto = cecoder-ui.html?id=0 */
  return true;
});
await wait(900);
const B1 = await state();
ok('B1 从任务页点「UI 设计工序」卡：跳到 UI 设计页且仍是专注态',
  B1.page === 'ui' && B1.focus === true && B1.store === '1', JSON.stringify(B1));
ok('B2 落地即终态：按钮文案已是「退出专注模式」', B1.label === '退出专注模式' && B1.pressed === 'true', JSON.stringify(B1));

/* 在 UI 设计页点一张没有 data-goto 的任务卡 → 整页跳到任务页 */
await p.evaluate(() => document.querySelector('.menu-btn').click()); await wait(300);
await p.evaluate(() => document.querySelectorAll('#wdViewTask .wd-card')[1].click());
await wait(900);
const C1 = await state();
ok('B3 UI 设计页 → 任务页（整页跳转）后依然专注',
  C1.page === 'task' && C1.focus === true && C1.store === '1' && C1.label === '退出专注模式', JSON.stringify(C1));

/* 首帧检查：直接 goto 任务页，等 load 后立刻读（此时 app.js 刚跑完，若靠 JS 补类会先闪一下） */
await p.goto(url('cecoder-task.html', 'id=0'), { waitUntil: 'domcontentloaded' });
const D0 = await p.evaluate(() => document.body.classList.contains('is-focus'));
await wait(500);
const D1 = await state();
ok('B4 直接刷新任务页：解析阶段就已带 is-focus（不是脚本跑完才补）', D0 === true && D1.focus === true, JSON.stringify([D0, D1.focus]));

/* ---------- C 记忆只对 task / ui 生效 ---------- */
await p.goto(url('cecoder-home.html'), { waitUntil: 'load' });
await wait(400);
const E1 = await state();
ok('C1 记忆=1 时进首页：不套专注态（首页没有这个模式）', E1.focus === false && E1.store === '1', JSON.stringify(E1));

/* ---------- D 退出专注：清记忆 + 还原左栏（中间跨了一次刷新） ---------- */
await p.goto(url('cecoder-task.html', 'id=0'), { waitUntil: 'load' });
await p.evaluate(() => localStorage.setItem('cecoder.focus', '0'));
await p.reload({ waitUntil: 'load' });
await wait(450);
/* 平常态先把左栏打开（模拟「进专注前左侧是开的」），再进专注 */
await p.click('.menu-btn'); await wait(420);
const F1 = await state();
await p.evaluate(() => document.getElementById('tkFocus').click());
await wait(420);
const F2 = await state();
await p.reload({ waitUntil: 'load' });      /* 中间整页刷新，考验记忆 */
await wait(450);
const F3 = await state();
await p.evaluate(() => document.getElementById('tkFocus').click());
await wait(520);
const F4 = await state();
ok('D1 平常态点 menu-btn 能开左栏', F1.wopen === true && F1.focus === false, JSON.stringify(F1));
ok('D2 进专注：左栏收起、记忆 focus=1 / focus.ws=1',
  F2.focus === true && F2.wopen === false && F2.store === '1'
  && (await p.evaluate(() => localStorage.getItem('cecoder.focus.ws'))) === '1', JSON.stringify(F2));
ok('D3 刷新后仍在专注（左栏依然是收的）', F3.focus === true && F3.wopen === false, JSON.stringify(F3));
ok('D4 退出专注：记忆清零、按钮回「专注模式」、左栏按记忆还原成开',
  F4.focus === false && F4.store === '0' && F4.label === '专注模式' && F4.wopen === true, JSON.stringify(F4));

/* 退出之后再刷新，不会又回到专注 */
await p.reload({ waitUntil: 'load' });
await wait(400);
const G1 = await state();
ok('D2 退出后刷新：仍是普通态', G1.focus === false && G1.store === '0', JSON.stringify(G1));

ok('Z 页面无 JS 报错', p.__e.length === 0, JSON.stringify(p.__e.slice(0, 3)));

await b.close();
console.log('\n第 137 轮：' + pass + ' 通过 / ' + fail.length + ' 失败');
fail.forEach(f => console.log('  ✗ ' + f));
process.exit(fail.length ? 1 : 0);
