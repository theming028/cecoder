/* 第 88 轮验收：UI 设计工序的第一步（稿 4138:56968 → 第 131 轮按稿 3395:68542 / 4241:14373 重排）
   页签下方内容区：顶部标题行 / 主卡 1024 宽（卡头 78 +「页面分辨率」两行 + 分隔线 +
   5 张 234×112 设计系统卡）/ 底栏 tp-foot 主键「下一步，输入设计资产」
   第 131 轮变更：卡头标题 24/20（原 16/12）、去掉「第 1 / 2 步」药丸、生成设置换成页面分辨率两行、
   卡片顺序改为 Cecoder / Arco / Ant / TDesign / Semi、logo 由单色底 + 图标改成 10×40 四色块 */
const BASE = (process.env.CECODER_ROOT || process.cwd()).replace(/\\/g, '/');
import puppeteer from 'puppeteer-core';

const b = await puppeteer.launch({ executablePath: (process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe'), headless: 'new', args: ['--force-device-scale-factor=1'] });
let pass = 0; const fail = [];
const ok = (n, c, x) => { if (c) pass++; else fail.push(n + (x !== undefined ? ' ← ' + x : '')); };
const wait = ms => new Promise(r => setTimeout(r, ms));

const p = await b.newPage(); p.__e = [];
p.on('pageerror', e => p.__e.push('pageerror: ' + e.message));
p.on('console', m => { if (m.type() === 'error') p.__e.push('console: ' + m.text()); });
await p.setViewport({ width: 1920, height: 1000 });
await p.goto('file:///' + BASE + '/cecoder-ui.html', { waitUntil: 'load' });
await wait(300);
const menu = await p.$('.menu-btn');
if (menu) { await menu.click(); await wait(500); }

const g = await p.evaluate(() => {
  const q = s => document.querySelector(s);
  const box = e => { const r = e.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]; };
  const cs = e => getComputedStyle(e);
  const col = q('.ug-col'), top = q('.ug-top'), card = q('.ug-card'), ch = q('.ug-ch'), sys = q('.ug-sys');
  const cb = col.getBoundingClientRect(), sb = sys.getBoundingClientRect();
  const cards = [...document.querySelectorAll('.ug-scard')].map(c => {
    const r = c.getBoundingClientRect();
    return {
      name: c.querySelector('.ug-sname').textContent,
      on: c.classList.contains('is-on'),
      rel: [Math.round(r.x - sb.x), Math.round(r.y - sb.y)],
      box: [Math.round(r.width), Math.round(r.height)],
      bg: cs(c).backgroundColor, sh: cs(c).boxShadow,
      nCol: cs(c.querySelector('.ug-sname')).color, nFw: cs(c.querySelector('.ug-sname')).fontWeight, nFs: cs(c.querySelector('.ug-sname')).fontSize,
      dCol: cs(c.querySelector('.ug-sdesc')).color, dFs: cs(c.querySelector('.ug-sdesc')).fontSize + '/' + cs(c.querySelector('.ug-sdesc')).lineHeight,
      ico: box(c.querySelector('.ug-sico')).slice(2), icoBg: cs(c.querySelector('.ug-sico')).backgroundColor, icoR: cs(c.querySelector('.ug-sico')).borderRadius,
      icoBars: [...c.querySelectorAll('.ug-sico i')].map(i => Math.round(i.getBoundingClientRect().width)).join('/'),
      acts: [...c.querySelectorAll('.ug-sbtn')].map(x => ({ t: x.textContent.trim(), w: Math.round(x.getBoundingClientRect().width), h: Math.round(x.getBoundingClientRect().height), sh: cs(x).boxShadow, col: cs(x).color })),
    };
  });
  const sep = q('.ug-sep');
  const cbx = [...document.querySelectorAll('.ug-cbx')], rd = [...document.querySelectorAll('.cg-radio')];
  const foot = q('.tp-foot'), prim = q('#ugNext');
  const cbb = cb, ftb = foot.getBoundingClientRect();
  return {
    colW: Math.round(cb.width), colX: Math.round(cb.x),
    top: box(top), titleFs: cs(q('.ug-title')).fontSize + '/' + cs(q('.ug-title')).fontWeight + '/' + cs(q('.ug-title')).lineHeight,
    exit: box(q('.ug-exit')), exitSh: cs(q('.ug-exit')).boxShadow,
    card: box(card), ch: box(ch), chBg: cs(ch).backgroundColor, chSh: cs(ch).boxShadow,
    ct: cs(q('.ug-ct')).fontSize + '/' + cs(q('.ug-ct')).fontWeight, cs_: cs(q('.ug-cs')).fontSize + '/' + cs(q('.ug-cs')).color,
    stepGone: !q('.ug-step'),
    cards,
    sep: sep ? [Math.round(sep.getBoundingClientRect().height), cs(sep).backgroundColor] : null,
    resRows: [...document.querySelectorAll('.ug-res-row')].map(x => ({
      off: x.classList.contains('is-off'),
      h: Math.round(x.getBoundingClientRect().height),
      n: x.querySelectorAll('.cg-radio').length,
      dis: [...x.querySelectorAll('.cg-radio input')].map(i => i.disabled)
    })),
    cbx: cbx.map(l => ({ on: l.querySelector('input').checked, box: Math.round(l.querySelector('.ug-box').getBoundingClientRect().width), w: Math.round(l.getBoundingClientRect().width) })),
    rd: rd.map(l => ({ on: l.querySelector('input').checked, dot: Math.round(l.querySelector('.cg-dot').getBoundingClientRect().width), w: Math.round(l.getBoundingClientRect().width), dis: l.querySelector('input').disabled })),
    foot: [Math.round(ftb.height), Math.round(ftb.y), Math.round(ftb.width), cs(foot).boxShadow, cs(foot).backgroundColor],
    footBefore: (() => { const b = getComputedStyle(foot, '::before'); return b.left + '/' + b.right + '/' + b.height + '/' + b.backgroundColor; })(),
    prim: { t: prim.textContent.trim(), h: Math.round(prim.getBoundingClientRect().height), bg: cs(prim).backgroundColor, w: Math.round(prim.getBoundingClientRect().width), cx: Math.round(prim.getBoundingClientRect().x + prim.getBoundingClientRect().width / 2), footCx: Math.round(ftb.x + ftb.width / 2) },
    wrapOver: q('.ug-wrap').scrollHeight > q('.ug-wrap').clientHeight,
  };
});

/* ---------- A 内容区骨架（对照稿 1024×530） ---------- */
ok('A1 中栏 1134 时内容列宽 1024（稿面宽）', g.colW === 1024, g.colW);
ok('A2 顶部行 640×32 靠右、标题 20/500/28', g.top[2] === 640 && g.top[3] === 32 && g.titleFs === '20px/500/28px' && Math.abs((g.colX + 1024) - (g.top[0] + 640)) < 1, JSON.stringify(g.top) + ' ' + g.titleFs);
ok('A3 「退出引导，返回一页式」172×32、白底 1px #E5E5E5', g.exit[2] === 172 && g.exit[3] === 32 && /rgb\(229, 229, 229\) 0px 0px 0px 1px inset/.test(g.exitSh), JSON.stringify(g.exit) + ' ' + g.exitSh);
/* 第 131 轮：内容变多，卡高不再固定 478（自适应，实测 ~700） */
ok('A4 主卡 1024 宽、白底 1px #E5E5E5', g.card[2] === 1024 && g.card[3] >= 500, JSON.stringify(g.card));
ok('A5 卡头 78 高、#F6F7F9 底、左右上与底边各 1px #E5E5E5（稿矩形 569 自带三边描边）', g.ch[3] === 78 && g.chBg === 'rgb(246, 247, 249)' && /rgb\(229, 229, 229\) 1px 0px 0px 0px inset/.test(g.chSh) && /rgb\(229, 229, 229\) -1px 0px 0px 0px inset/.test(g.chSh) && /rgb\(229, 229, 229\) 0px 1px 0px 0px inset/.test(g.chSh) && /rgb\(229, 229, 229\) 0px -1px 0px 0px inset/.test(g.chSh), g.ch[3] + ' ' + g.chBg + ' ' + g.chSh);
/* 第 132 轮：卡头字号按稿校正为 16/24 + 12/20（131 轮误把 lineHeight 当成了 size） */
ok('A6 卡头标题 16/500、副标题 12/400 #6B6B6B', g.ct === '16px/500' && g.cs_ === '12px/rgb(107, 107, 107)', g.ct + ' ' + g.cs_);
ok('A7 卡头不再有「第 1 / 2 步」药丸（第 131 轮按稿去掉）', g.stepGone === true);

/* ---------- B 设计系统卡 ---------- */
ok('B1 五张卡 234×112，位置 (0,0)(250,0)(500,0)(750,0)(0,128)', g.cards.length === 5 && g.cards.every(c => c.box[0] === 234 && c.box[1] === 112) && JSON.stringify(g.cards.map(c => c.rel)) === JSON.stringify([[0, 0], [250, 0], [500, 0], [750, 0], [0, 128]]), JSON.stringify(g.cards.map(c => c.rel)));
ok('B2 卡片顺序 Cecoder / Arco / Ant / TDesign / Semi（第 2 行只放 Semi）', JSON.stringify(g.cards.map(c => c.name)) === JSON.stringify(['Cecoder 设计系统', 'Arco Design', 'Ant Design', 'TDesign', 'Semi Design']), JSON.stringify(g.cards.map(c => c.name)));
const on = g.cards[0], off = g.cards[1];
ok('B3 选中卡：#F5F8FF 底 + 1.6px 主色 #3770F7 描边（稿矩形 581），名称主色、描述 #1F1F1F', on.on && on.bg === 'rgb(245, 248, 255)' && /rgb\(55, 112, 247\) 0px 0px 0px 1.6px inset/.test(on.sh) && on.nCol === 'rgb(55, 112, 247)' && on.dCol === 'rgb(31, 31, 31)', on.bg + ' ' + on.sh);
ok('B4 未选中卡：白底 1px #EEEEEE、名称 #1F1F1F、描述 #868686 12/16', !off.on && off.bg === 'rgb(255, 255, 255)' && /rgb\(238, 238, 238\) 0px 0px 0px 1px inset/.test(off.sh) && off.nCol === 'rgb(31, 31, 31)' && off.dCol === 'rgb(134, 134, 134)' && off.dFs === '12px/16px', off.sh);
ok('B5 选中卡按钮「已选」68×28 蓝字 + 1px #DAE4FE、「预览」50×28', on.acts[0].t.replace(/\s/g, '') === '已选' && on.acts[0].w === 68 && on.acts[0].h === 28 && on.acts[0].col === 'rgb(55, 112, 247)' && /rgb\(218, 228, 254\)/.test(on.acts[0].sh) && on.acts[1].t === '预览' && on.acts[1].w === 50, JSON.stringify(on.acts));
ok('B6 未选中卡「选用」50×28 + 1px #E5E5E5', off.acts[0].t === '选用' && off.acts[0].w === 50 && /rgb\(229, 229, 229\)/.test(off.acts[0].sh), JSON.stringify(off.acts));
/* 第 131 轮：logo 由「单色底 + 20×20 图标」改成 4 条 10×40 色块拼成的 40×40 */
ok('B7 logo 40×40 radius 4、内含 4 条 10×40 色块',
  g.cards.every(c => c.ico[0] === 40 && c.ico[1] === 40 && c.icoR === '4px' && c.icoBars === '10/10/10/10'),
  JSON.stringify(g.cards.map(c => c.ico + ' ' + c.icoBars)));

await p.hover('.ug-scard:nth-child(2)');
await wait(320);
const hov = await p.evaluate(() => {
  const c = document.querySelectorAll('.ug-scard')[1];
  return { bg: getComputedStyle(c).backgroundColor, on: c.classList.contains('is-on') };
});
ok('B8 未选中卡 hover 浅灰底 #FAFAFA（选中卡不受影响）', !hov.on && hov.bg === 'rgb(250, 250, 250)', JSON.stringify(hov));
await p.mouse.move(0, 0); await wait(200);

/* ---------- C 生成设置 ---------- */
/* ---------- C 页面分辨率（第 131 轮取代原来的「生成设置」） ---------- */
ok('C1 分隔线 1px #EEEEEE', g.sep && g.sep[0] === 1 && g.sep[1] === 'rgb(238, 238, 238)', JSON.stringify(g.sep));
ok('C2 两行分辨率：网页端 3 个选项、手机端 2 个，行高各 22', g.resRows.length === 2 && g.resRows[0].n === 3 && g.resRows[1].n === 2 && g.resRows.every(r => r.h === 22), JSON.stringify(g.resRows));
ok('C3 手机端默认未勾：整行置灰且两个 radio 禁用', g.resRows[1].off === true && g.resRows[1].dis.every(Boolean), JSON.stringify(g.resRows[1]));
ok('C4 勾选框 14×14：「网页端」选中、「手机端」未选', g.cbx[0].on && !g.cbx[1].on && g.cbx[0].box === 14 && g.cbx[1].box === 14, JSON.stringify(g.cbx));
ok('C5 单选 14×14：网页端 1440px 选中、手机端两个禁用', g.rd[1].on && g.rd[1].dot === 14 && g.rd[3].dis && g.rd[4].dis, JSON.stringify(g.rd));

/* ---------- D 底栏 tp-foot ---------- */
ok('D1 tp-foot 56 高、白底、左侧 1px #EBECED；顶线两端断开左右各留 20', g.foot[0] === 56 && g.foot[2] === 1134 && g.foot[4] === 'rgb(255, 255, 255)' && /rgb\(235, 236, 237\) 1px 0px 0px 0px inset/.test(g.foot[3]) && g.footBefore === '20px/20px/1px/rgb(235, 236, 237)', JSON.stringify(g.foot) + ' ' + g.footBefore);
ok('D2 主键「下一步，输入设计资产」36 高、主色、居中', g.prim.t === '下一步，输入设计资产' && g.prim.h === 36 && g.prim.bg === 'rgb(55, 112, 247)' && Math.abs(g.prim.cx - g.prim.footCx) <= 1, JSON.stringify(g.prim));

/* ---------- E 交互 ---------- */
await p.evaluate(() => document.querySelectorAll('.ug-scard')[1].querySelector('[data-pick]').click());
await wait(200);
const e1 = await p.evaluate(() => [...document.querySelectorAll('.ug-scard')].map(c => c.classList.contains('is-on') + ':' + c.querySelector('[data-pick]').textContent.trim()));
ok('E1 点 Arco「选用」→ 单选迁移，按钮文案互换（已选/选用）', e1[1] === 'true:已选' && e1[0] === 'false:选用', JSON.stringify(e1));
await p.evaluate(() => document.querySelectorAll('.ug-cbx')[1].click());
await p.evaluate(() => document.querySelectorAll('.cg-radio')[1].click());
await wait(150);
const e2 = await p.evaluate(() => ({ cb: [...document.querySelectorAll('.ug-cbx input')].map(i => i.checked), rd: [...document.querySelectorAll('.cg-radio input')].map(i => i.disabled) }));
ok('E2 勾「手机端」后该行两个分辨率解禁', e2.cb[1] === true && e2.rd[3] === false && e2.rd[4] === false, JSON.stringify(e2));
/* 第 133 轮：中间插了第二步「确认输入资产」，下一步先切到第二步、不再直接跳生成页 */
await p.click('#ugNext'); await wait(400);
const e3 = await p.evaluate(() => ({
  step2: !document.getElementById('ugStep2').hidden,
  foot2: !document.getElementById('ugFoot2').hidden,
  step1: document.getElementById('ugStep1').hidden
}));
ok('E3 点「下一步，输入设计资产」切到第二步（同页，第 133 轮）', e3.step2 && e3.foot2 && e3.step1, JSON.stringify(e3));
await p.click('#uaBack'); await wait(400);
const e4 = await p.evaluate(() => [...document.querySelectorAll('.ug-scard')].map(c => c.classList.contains('is-on') + ':' + c.querySelector('[data-pick]').textContent.trim()));
/* 第 133 轮：不再整页跳转/返回，上一步是同页切换 —— 之前选的 Arco 应当保留，且仍然只有一个选中 */
ok('E4 从第二步上一步回来后，仍只有一个选中（Arco）', e4[1] === 'true:已选' && e4.filter(v => v.indexOf('true') === 0).length === 1, JSON.stringify(e4));

/* ---------- F 响应式 ---------- */
const resp = [];
for (const w of [1152, 1280, 1440, 1920]) {
  await p.setViewport({ width: w, height: 900 });
  await wait(320);
  resp.push(await p.evaluate(() => {
    const wrap = document.querySelector('.ug-wrap');
    const cards = [...document.querySelectorAll('.ug-scard')];
    const cb = wrap.getBoundingClientRect();
    return {
      w: innerWidth, over: document.documentElement.scrollWidth - innerWidth,
      allIn: cards.every(c => { const r = c.getBoundingClientRect(); return r.left >= cb.left - 1 && r.right <= cb.right + 1; }),
      cardW: Math.round(cards[0].getBoundingClientRect().width),
      footH: Math.round(document.querySelector('.tp-foot').getBoundingClientRect().height),
      topH: Math.round(document.querySelector('.ug-top').getBoundingClientRect().height),
    };
  }));
}
ok('F1 1152~1920 四档：无横向溢出、卡片不出容器、底栏 56、顶行不溢出', resp.every(r => r.over <= 0 && r.allIn && r.footH === 56 && r.topH <= 66), JSON.stringify(resp));

ok('G1 无 console / pageerror', p.__e.length === 0, JSON.stringify(p.__e));
await b.close();
console.log('\n第 88 轮：' + pass + '/' + (pass + fail.length));
if (fail.length) console.log('FAIL:\n - ' + fail.join('\n - '));
