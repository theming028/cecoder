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
ok('A4 260ms 内完全展开到 320',
  (await h.evaluate(() => Math.round(document.getElementById('wsDrawer').getBoundingClientRect().width))) === 320);
await h.mouse.move(900, 760);
await wait(420);
ok('A5 离开后 420ms 内收回（延迟 160 + 滑动 160）',
  (await h.evaluate(() => Math.round(document.getElementById('wsDrawer').getBoundingClientRect().width))) === 0);

/* ---------- B ug-card 的页面类型 → 页面宽度依赖 ---------- */
await h.goto('file:///' + BASE + '/cecoder-ui.html?id=0', { waitUntil: 'load' });
await wait(1200);

const read = () => h.evaluate(() => {
  const w = document.getElementById('ugWidthOpt');
  const types = [...document.querySelectorAll('#uiBlank .ug-cbx input')].map(i => i.checked);
  const rs = [...w.querySelectorAll('input[type=radio]')].map(r => ({ d: r.disabled, c: r.checked }));
  return { types, off: w.classList.contains('is-disabled'), aria: w.getAttribute('aria-disabled'), op: +getComputedStyle(w).opacity, rs };
});
const setType = (i, v) => h.evaluate(([i, v]) => {
  const el = document.querySelectorAll('#uiBlank .ug-cbx input')[i];
  el.checked = v; el.dispatchEvent(new Event('change', { bubbles: true }));
}, [i, v]);

const B0 = await read();
ok('B1 初始（网页端勾选）宽度组是启用的', B0.types[0] === true && !B0.off && B0.op === 1, JSON.stringify(B0));
ok('B2 初始默认选中 1440', B0.rs[0].c === true && B0.rs[1].c === false && B0.rs.every(r => !r.d), JSON.stringify(B0.rs));

await setType(0, false);
await wait(200);
const B1 = await read();
ok('B3 两个都取消后整组置灰（is-disabled + opacity .45）', B1.off && B1.op === 0.45, JSON.stringify([B1.off, B1.op]));
ok('B4 置灰时 radio 真正 disabled 且无选中', B1.rs.every(r => r.d && !r.c), JSON.stringify(B1.rs));
ok('B5 无障碍标记跟着走（aria-disabled=true）', B1.aria === 'true', B1.aria);

await setType(1, true);
await wait(200);
const B2 = await read();
ok('B6 只勾手机端也恢复启用', !B2.off && B2.aria === 'false' && B2.op === 1, JSON.stringify([B2.off, B2.aria, B2.op]));
ok('B7 恢复时补回默认宽度（1440）', B2.rs[0].c === true && B2.rs.every(r => !r.d), JSON.stringify(B2.rs));

await setType(1, false);
await wait(200);
const B3 = await read();
ok('B8 再全部取消又回到置灰', B3.off && B3.rs.every(r => r.d), JSON.stringify(B3));

await setType(0, true);
await wait(200);
const B4 = await read();
ok('B9 重新勾网页端再次启用', !B4.off && B4.rs.every(r => !r.d) && B4.rs[0].c, JSON.stringify(B4));

ok('E1 全程无 JS 报错', errs.length === 0, JSON.stringify(errs.slice(0, 3)));

await b.close();
console.log(`\n${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
