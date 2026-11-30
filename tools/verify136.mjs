/* 第 136 轮验收：
   ① 「分辨率」前的竖线左右等距 12px
   ② ua-file-link 文字 14/500（中粗），hover 只变色不下划线
   ③ 分辨率下拉换新稿（4205:22937，256×258）：
      「网页端」3 条 +「手机端」2 条，行 240×32、行距 2，选中 #F5F8FF + inset 1px #DAE4FE + 主色字，
      手机端行尾 12px 处跟「适配 …」说明（12/20 #868686），点行仍然联动画板尺寸 */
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
await p.goto('file:///' + BASE + '/cecoder-ui.html?id=0', { waitUntil: 'load' });
await wait(450);

/* ============================================================
   ① 竖线两侧等距 12
   ============================================================ */
const A = await p.evaluate(() => {
  const rows = [...document.querySelectorAll('.ug-res-row')];
  return rows.map(row => {
    const cb = row.querySelector('.ug-cbx').getBoundingClientRect();
    const vs = row.querySelector('.ug-vsep').getBoundingClientRect();
    const lb = row.querySelector('.ug-res-l').getBoundingClientRect();
    return {
      left: +(vs.left - cb.right).toFixed(1), w: +vs.width.toFixed(1), h: +vs.height.toFixed(1),
      right: +(lb.left - vs.right).toFixed(1), bg: getComputedStyle(row.querySelector('.ug-vsep')).backgroundColor,
    };
  });
});
ok('A1 两根竖线：左 12 / 右 12（等距）、1×16、#E5E5E5',
  A.length === 2 && A.every(r => r.left === 12 && r.right === 12 && r.w === 1 && r.h === 16 && /rgb\(229, 229, 229\)/.test(r.bg)),
  JSON.stringify(A));

/* ============================================================
   ② 文件名中粗、hover 不下划线
   ============================================================ */
await p.click('#ugNext'); await wait(300);
await p.click('#uaSearch'); await wait(1800);
const B0 = await p.evaluate(() => {
  const a = document.querySelector('.ua-file-link');
  const cs = getComputedStyle(a);
  return { w: cs.fontWeight, deco: cs.textDecorationLine, fs: cs.fontSize + '/' + cs.lineHeight, color: cs.color, n: document.querySelectorAll('.ua-file-link').length };
});
ok('B1 文件名 14/22 · 500（中粗）、无下划线', B0.w === '500' && B0.deco === 'none' && B0.fs === '14px/22px' && B0.color === 'rgb(31, 31, 31)', JSON.stringify(B0));
await p.hover('.ua-file-link'); await wait(220);
const B1 = await p.evaluate(() => {
  const a = document.querySelector('.ua-file-link');
  const cs = getComputedStyle(a);
  return { deco: cs.textDecorationLine, color: cs.color, w: cs.fontWeight };
});
ok('B2 hover：主色字、仍然没有下划线', B1.deco === 'none' && /rgb\(55, 112, 247\)/.test(B1.color) && B1.w === '500', JSON.stringify(B1));

/* ============================================================
   ③ 分辨率下拉换新稿
   ============================================================ */
await p.goto('file:///' + BASE + '/cecoder-uidone.html?id=0', { waitUntil: 'load' });
await wait(450);
await p.click('#udRes'); await wait(360);
const C = await p.evaluate(() => {
  const pop = document.getElementById('udResPop');
  const R = pop.getBoundingClientRect();
  const cs = getComputedStyle(pop);
  const rel = (el) => { const r = el.getBoundingClientRect(); return [Math.round(r.x - R.x), Math.round(r.y - R.y), Math.round(r.width), Math.round(r.height)]; };
  const rows = [...pop.querySelectorAll('.ud-res-row')];
  const on = pop.querySelector('.ud-res-row.is-on');
  const onCS = getComputedStyle(on);
  const mob = rows[3];
  return {
    w: Math.round(R.width), h: Math.round(R.height), pad: cs.padding, radius: cs.borderRadius,
    bg: cs.backgroundColor, blur: cs.backdropFilter || cs.webkitBackdropFilter, shadow: cs.boxShadow,
    title: pop.querySelector('.ud-res-h').textContent, titleGeo: rel(pop.querySelector('.ud-res-h')),
    titleFs: (() => { const s = getComputedStyle(pop.querySelector('.ud-res-h')); return s.fontSize + '/' + s.lineHeight + '/' + s.fontWeight; })(),
    rows: rows.map(r => ({ t: r.querySelector('.ud-res-k').textContent, geo: rel(r), on: r.classList.contains('is-on'), ico: rel(r.querySelector('.ud-res-ico')) })),
    grpGeo: rel(pop.querySelector('.ud-res-grp')),
    gTxt: pop.querySelector('.ud-res-g').textContent, gGeo: rel(pop.querySelector('.ud-res-g')),
    onBg: onCS.backgroundColor, onShadow: onCS.boxShadow,
    onColor: getComputedStyle(on.querySelector('.ud-res-k')).color,
    onIcoColor: getComputedStyle(on.querySelector('.ud-res-ico')).color,
    sub: { t: mob.querySelector('.ud-res-sub').textContent, geo: rel(mob.querySelector('.ud-res-sub')),
      lkGeo: rel(mob.querySelector('.ud-res-lk')), color: getComputedStyle(mob.querySelector('.ud-res-sub')).color,
      fs: getComputedStyle(mob.querySelector('.ud-res-sub')).fontSize + '/' + getComputedStyle(mob.querySelector('.ud-res-sub')).lineHeight },
    icoBox: rel(rows[0].querySelector('.ud-res-ico')),
  };
});
ok('C1 面板 256×258、内距 12/8/8、r8、白 90% + blur15',
  C.w === 256 && C.h === 258 && C.pad === '12px 8px 8px' && C.radius === '8px'
  && /rgba\(255, 255, 255, 0\.9\)/.test(C.bg) && /blur\(15px\)/.test(C.blur), JSON.stringify([C.w, C.h, C.pad, C.radius, C.bg, C.blur]));
ok('C2 标题「网页端」12/20·500，位于 (16,12)', C.title === '网页端' && C.titleFs === '12px/20px/500' && C.titleGeo[0] === 16 && C.titleGeo[1] === 12, JSON.stringify([C.title, C.titleFs, C.titleGeo]));
ok('C3 5 条预设、行 240×32 @x8、行距 2（y=40/74/108/184/218）',
  C.rows.length === 5 && C.rows.every(r => r.geo[2] === 240 && r.geo[3] === 32 && r.geo[0] === 8)
  && C.rows.map(r => r.geo[1]).join(',') === '40,74,108,184,218', JSON.stringify(C.rows.map(r => r.geo)));
ok('C4 文案：1280 x 720 / 1440 x 900 / 1920 x 1080 / 440 x 956 / 412 x 915',
  C.rows.map(r => r.t).join('|') === '1280 x 720|1440 x 900|1920 x 1080|440 x 956|412 x 915', C.rows.map(r => r.t).join('|'));
ok('C5 「手机端」分组 y=156、标题 (16,156)，两条在 184/218',
  C.grpGeo[1] === 156 && C.gTxt === '手机端' && C.gGeo[0] === 16 && C.gGeo[1] === 156, JSON.stringify([C.grpGeo, C.gTxt, C.gGeo]));
ok('C6 选中行「1440 x 900」：#F5F8FF + inset 1px #DAE4FE + 主色字与图标',
  C.rows[1].on && C.rows.filter(r => r.on).length === 1
  && /rgb\(245, 248, 255\)/.test(C.onBg) && /rgb\(218, 228, 254\) 0px 0px 0px 1px inset/.test(C.onShadow)
  && /rgb\(55, 112, 247\)/.test(C.onColor) && /rgb\(55, 112, 247\)/.test(C.onIcoColor), JSON.stringify([C.onBg, C.onShadow, C.onColor]));
ok('C7 图标 14×14；手机端行尾 12px 处跟「适配 iPhone」12/20 #868686',
  C.icoBox[2] === 14 && C.icoBox[3] === 14
  && C.sub.t === '适配 iPhone' && C.sub.fs === '12px/20px' && /rgb\(134, 134, 134\)/.test(C.sub.color)
  && C.sub.geo[0] - (C.sub.lkGeo[0] + C.sub.lkGeo[2]) === 12, JSON.stringify([C.icoBox, C.sub]));

/* 点「1920 x 1080」→ 画板联动、面板收起 */
await p.evaluate(() => { document.querySelectorAll('#udResPop .ud-res-row')[2].click(); });
await wait(420);
const D = await p.evaluate(() => ({
  hidden: document.getElementById('udResPop').hidden,
  label: document.querySelector('#udRes .ud-sel-v').textContent,
  on: document.querySelector('#udResPop .ud-res-row.is-on .ud-res-k').textContent,
  bw: getComputedStyle(document.getElementById('udBoard')).width,
  bh: getComputedStyle(document.getElementById('udBoard')).height,
}));
ok('D1 点「1920 x 1080」：面板收起、触发器回填 1920x1080、画板 1920×1080',
  D.hidden && D.label === '1920x1080' && D.on === '1920 x 1080' && D.bw === '1920px' && D.bh === '1080px', JSON.stringify(D));

/* 手机那条也要能联动（440×956） */
await p.click('#udRes'); await wait(240);
await p.evaluate(() => { document.querySelectorAll('#udResPop .ud-res-row')[3].click(); });
await wait(420);
const E = await p.evaluate(() => ({
  label: document.querySelector('#udRes .ud-sel-v').textContent,
  bw: getComputedStyle(document.getElementById('udBoard')).width,
  bh: getComputedStyle(document.getElementById('udBoard')).height,
}));
ok('D2 点「440 x 956」：画板 440×956、触发器 440x956', E.label === '440x956' && E.bw === '440px' && E.bh === '956px', JSON.stringify(E));

/* 面板不出横向滚动条（2 位数的「适配 Android」也不会把行撑破） */
const F = await p.evaluate(() => {
  const pop = document.getElementById('udResPop');
  return { sw: pop.scrollWidth, cw: pop.clientWidth, rowOver: [...pop.querySelectorAll('.ud-res-row')].some(r => r.scrollWidth > r.clientWidth) };
});
ok('D3 面板与行都无横向溢出', F.sw <= F.cw && !F.rowOver, JSON.stringify(F));

ok('Z 页面无 JS 报错', p.__e.length === 0, JSON.stringify(p.__e.slice(0, 3)));

await b.close();
console.log('\n第 136 轮：' + pass + ' 通过 / ' + fail.length + ' 失败');
fail.forEach(f => console.log('  ✗ ' + f));
process.exit(fail.length ? 1 : 0);
