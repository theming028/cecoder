/* 第 129 轮验收：专注模式下「悬停看任务栏」
   需求：专注态在 task-tabs 下方露出首页那颗 menu-btn，悬停就地滑出整个左栏（浮层），
   不挤压内容列，方便不切页面换任务卡。
   实现要点：
   · `body.is-focus .menu-btn` 由 display:none 改为显示，task/ui 页放在 tabs 下沿（top 48 / left 12）；
   · `.ws-drawer` 在专注态改成 absolute 浮层（z 40、left 40 让开按钮、宽 .22s 滑出、带投影）；
   · hover 按钮或侧栏 → .is-peek；离开 220ms 收回；点按钮锁开/锁收；退出专注清理；
   · 专注态强制 menu-btn 不淡出（否则悬停处元素消失，展开/收起会抖），并静默那条「展开任务列表」提示。 */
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

await h.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
await h.goto('file:///' + BASE + '/cecoder-task.html?id=0', { waitUntil: 'load' });
await wait(1200);

const read = () => h.evaluate(() => {
  const mb = document.querySelector('.menu-btn'), dr = document.getElementById('wsDrawer');
  const m = mb.getBoundingClientRect(), d = dr.getBoundingClientRect();
  const pm = document.getElementById('panelMain').getBoundingClientRect();
  const tabs = document.querySelector('.task-tabs').getBoundingClientRect();
  const ms = getComputedStyle(mb), ds = getComputedStyle(dr);
  return {
    focus: document.body.classList.contains('is-focus'),
    mb: { l: Math.round(m.left), r: Math.round(m.right), t: Math.round(m.top), w: Math.round(m.width), h: Math.round(m.height), disp: ms.display, op: +ms.opacity },
    tabsBottom: Math.round(tabs.bottom),
    dr: { l: Math.round(d.left), w: Math.round(d.width), vis: ds.visibility, pos: ds.position, z: ds.zIndex, peek: dr.classList.contains('is-peek') },
    pmW: Math.round(pm.width), pmX: Math.round(pm.left),
    tipOn: !!document.querySelector('.cds-tip.is-on')
  };
});

/* ---------- A 进入专注：按钮出现 ---------- */
await h.click('#tkFocus');
await wait(700);
const A = await read();
ok('A1 已在专注态', A.focus === true, String(A.focus));
ok('A2 menu-btn 显示出来（原来是 display:none）', A.mb.disp !== 'none' && A.mb.op === 1, JSON.stringify(A.mb));
ok('A3 尺寸仍是 28×28', A.mb.w === 28 && A.mb.h === 28, JSON.stringify([A.mb.w, A.mb.h]));
ok('A4 位置落在 task-tabs 下沿（距底 4~12px）', A.mb.t - A.tabsBottom >= 4 && A.mb.t - A.tabsBottom <= 12, JSON.stringify([A.mb.t, A.tabsBottom]));
ok('A5 专注态左栏初始是收起的（宽 0 / hidden）', A.dr.w === 0 && A.dr.vis === 'hidden' && !A.dr.peek, JSON.stringify(A.dr));
ok('A6 专注态左栏是浮层（absolute + 高层级）', A.dr.pos === 'absolute' && +A.dr.z >= 30, JSON.stringify([A.dr.pos, A.dr.z]));

/* ---------- B 悬停按钮：浮层滑出且不挤压内容 ---------- */
const c = await h.evaluate(() => { const r = document.querySelector('.menu-btn').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
await h.mouse.move(c.x, c.y);
await wait(420);
const B = await read();
ok('B1 悬停后左栏滑出（320 宽 / visible / is-peek）', B.dr.w === 320 && B.dr.vis === 'visible' && B.dr.peek, JSON.stringify(B.dr));
ok('B2 浮层左缘与 panel-main 左对齐（误差 ≤ 1px）', Math.abs(B.dr.l - B.pmX) <= 1, JSON.stringify([B.dr.l, B.pmX]));
ok('B3 浮层盖住按钮时按钮淡出（鼠标随之落到浮层上）', B.mb.op === 0, String(B.mb.op));
ok('B4 不挤压内容列（panel-main 宽度不变）', B.pmW === A.pmW, JSON.stringify([A.pmW, B.pmW]));
ok('B5 专注态不弹「展开任务列表」提示', B.tipOn === false, String(B.tipOn));

/* 抖动检测：浮层盖住按钮后，收起定时器必须被浮层的 mouseenter 兜住 —— 连续采样 is-peek 不能掉 */
const flick = [];
for (let i = 0; i < 6; i++) { await wait(120); flick.push(await h.evaluate(() => document.getElementById('wsDrawer').classList.contains('is-peek'))); }
ok('B6 悬停 0.7s 内不抖（is-peek 始终为真）', flick.every(Boolean), JSON.stringify(flick));

/* ---------- C 移入浮层保持，移出收回 ---------- */
await h.mouse.move(200, 420);
await wait(420);
const C = await read();
ok('C1 鼠标移进浮层后保持展开', C.dr.peek === true && C.dr.w === 320, JSON.stringify(C.dr));
await h.mouse.move(900, 760);
await wait(600);
const D = await read();
ok('D1 移出后自动收回（宽 0 / hidden / 去 peek）', D.dr.w === 0 && D.dr.vis === 'hidden' && !D.dr.peek, JSON.stringify(D.dr));
ok('D2 收回后按钮仍可见', D.mb.op === 1, String(D.mb.op));

/* ---------- E 点按钮锁开 / 再点锁收 ---------- */
await h.evaluate(() => document.querySelector('.menu-btn').click());
await wait(400);
const E1 = await read();
ok('E1 点一次：浮层锁开（鼠标不在按钮上也保持）', E1.dr.peek === true && E1.dr.w === 320, JSON.stringify(E1.dr));
await h.mouse.move(900, 760);
await wait(500);
const E2 = await read();
ok('E2 锁开状态不会因为鼠标移开而收回', E2.dr.peek === true && E2.dr.w === 320, JSON.stringify(E2.dr));
await h.evaluate(() => document.querySelector('.menu-btn').click());
await wait(400);
const E3 = await read();
ok('E3 再点一次收起', E3.dr.w === 0 && !E3.dr.peek, JSON.stringify(E3.dr));

/* ---------- F 退出专注：回到常规行为 ---------- */
await h.click('#tkFocus');
await wait(700);
const F = await read();
ok('F1 退出专注后 is-peek 已清理', !F.dr.peek, JSON.stringify(F.dr));
ok('F2 退出后左栏按进入前的状态还原（或恢复常规开合）', F.focus === false, String(F.focus));

/* 常规态悬停不再触发浮层 */
await h.mouse.move(c.x, c.y);
await wait(420);
const G = await read();
ok('G1 常规态悬停按钮不会打开专注浮层', !G.dr.peek, JSON.stringify(G.dr));

ok('E9 全程无 JS 报错', errs.length === 0, JSON.stringify(errs.slice(0, 3)));

await b.close();
console.log(`\n${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
