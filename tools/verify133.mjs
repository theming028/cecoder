/* 第 133 轮验收：UI 设计 · 第二步「确认输入资产」
   稿：空状态 4241:14309（1024×616）/ 有内容 4241:14362（1024×996）
   A 第一步 → 第二步（同页切换、底栏换三键）
   B 空状态布局（卡高 616、空态块 630×70、通栏线 212、两个区块 232/474、暂无设计文件 80）
   C 空 → 有内容（检索结果 + 4 行设计文件 + PRD 行 + 文本域；卡高 996、区块 232/642）
   D 交互（手动补充/收起、移除、上一步、跳过/开始生成） */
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

await h.setViewport({ width: 1920, height: 1400, deviceScaleFactor: 1 });
await h.goto('file:///' + BASE + '/cecoder-ui.html?id=0', { waitUntil: 'load' });
await wait(1100);

/* ---------- A 进入第二步 ---------- */
const A0 = await h.evaluate(() => ({
  s1: !document.getElementById('ugStep1').hidden,
  s2: !document.getElementById('ugStep2').hidden
}));
ok('A0 初始只显示第一步', A0.s1 && !A0.s2, JSON.stringify(A0));

await h.click('#ugNext');
await wait(400);
const A = await h.evaluate(() => {
  const card = document.querySelector('.ua-card');
  const cr = card.getBoundingClientRect();
  const q = s => card.querySelector(s);
  const box = el => { const r = el.getBoundingClientRect(); return [Math.round(r.y - cr.y), Math.round(r.width), Math.round(r.height)]; };
  const cs = el => getComputedStyle(el);
  const empty = q('#uaEmpty'), btn = q('#uaSearch');
  const ch = q('.ug-ch');
  return {
    s1: document.getElementById('ugStep1').hidden,
    s2: !document.getElementById('ugStep2').hidden,
    foot1: document.getElementById('ugFoot1').hidden,
    foot2: !document.getElementById('ugFoot2').hidden,
    card: [Math.round(cr.width), Math.round(cr.height)],
    title: q('.ug-ct').textContent.trim(), titleFs: cs(q('.ug-ct')).fontSize + '/' + cs(q('.ug-ct')).lineHeight + '/' + cs(q('.ug-ct')).fontWeight,
    sub: q('.ug-cs').textContent.trim(), subFs: cs(q('.ug-cs')).fontSize + '/' + cs(q('.ug-cs')).lineHeight, subCol: cs(q('.ug-cs')).color,
    empty: box(empty), emptyCx: Math.round(empty.getBoundingClientRect().x + empty.getBoundingClientRect().width / 2 - (cr.x + cr.width / 2)),
    btn: [Math.round(btn.getBoundingClientRect().width), Math.round(btn.getBoundingClientRect().height)],
    btnSh: cs(btn).boxShadow, btnCol: cs(btn).color,
    emptyT: cs(q('.ua-empty-t')).color + ' ' + cs(q('.ua-empty-t')).fontSize + '/' + cs(q('.ua-empty-t')).lineHeight,
    rule: box(q('.ua-ruleline')),
    secs: [...card.querySelectorAll('.ua-sec')].map(box),
    box: box(q('.ua-box')), boxBg: cs(q('.ua-box')).backgroundColor, boxPad: cs(q('.ua-box')).paddingTop + '/' + cs(q('.ua-box')).paddingLeft,
    drop: box(q('#uaFilesEmpty')), dropTxt: q('#uaFilesEmpty').textContent.trim(),
    req: q('.ua-req').textContent.trim() + ' ' + cs(q('.ua-req')).color,
    url: box(q('.ua-url')), add: Math.round(q('.ua-add').getBoundingClientRect().width),
    frbtn: cs(q('.ua-up .ua-frbtn')).color + ' ' + cs(q('.ua-up .ua-frbtn')).boxShadow
  };
});
ok('A1 点「下一步」切到第二步、底栏换成三键（同页，不跳生成页）',
  A.s1 && A.s2 && A.foot1 && A.foot2, JSON.stringify([A.s1, A.s2, A.foot1, A.foot2]));
ok('A2 卡头「第二步：确认输入资产」16/24·500，副标题 12/20 #6B6B6B',
  A.title === '第二步：确认输入资产' && A.titleFs === '16px/24px/500' && A.subFs === '12px/20px' && A.subCol === 'rgb(107, 107, 107)',
  A.title + ' ' + A.titleFs + ' ' + A.subFs + ' ' + A.subCol);
ok('A3 空状态卡 1024×616（稿 4241:14309）', A.card[0] === 1024 && A.card[1] === 616, JSON.stringify(A.card));

/* ---------- B 空状态 ---------- */
ok('B1 空态块 630×70、水平居中、距卡顶 110', A.empty[0] === 110 && A.empty[1] === 630 && A.empty[2] === 70 && Math.abs(A.emptyCx) <= 1, JSON.stringify([A.empty, A.emptyCx]));
ok('B2「智能检索输入资产」162×32、蓝框 #6692F9、主色字', A.btn[0] === 162 && A.btn[1] === 32 && /rgb\(102, 146, 249\)/.test(A.btnSh) && A.btnCol === 'rgb(55, 112, 247)', JSON.stringify([A.btn, A.btnSh, A.btnCol]));
ok('B3 空态说明 14/22 #6B6B6B', A.emptyT === 'rgb(107, 107, 107) 14px/22px', A.emptyT);
ok('B4 通栏线 1px #EEEEEE 位于 212', A.rule[0] === 212 && A.rule[2] === 1, JSON.stringify(A.rule));
ok('B5 两个区块在 232 / 474（标题 22 + 12 + 容器）', A.secs[0][0] === 232 && A.secs[1][0] === 474, JSON.stringify(A.secs));
ok('B6 区块容器 #F6F7F9、内距 16、空态高 184', A.boxBg === 'rgb(246, 247, 249)' && A.boxPad === '16px/16px' && A.box[2] === 184, JSON.stringify([A.boxBg, A.boxPad, A.box]));
ok('B7「暂无设计文件」白块 80 高、14/22 #868686', A.drop[2] === 80 && A.dropTxt === '暂无设计文件', JSON.stringify(A.drop));
ok('B8「必选/必填」12 号红字 #F53F3F', A.req === '必选/必填 rgb(245, 63, 63)', A.req);
ok('B9 URL 输入 32 高、右侧「添加」60 宽；上传键是蓝框主色 #3770F7',
  A.url[2] === 32 && A.add === 60 && /rgb\(102, 146, 249\) 0px 0px 0px 1px inset/.test(A.frbtn) && /^rgb\(55, 112, 247\)/.test(A.frbtn), JSON.stringify([A.url, A.add, A.frbtn]));

/* ---------- C 空 → 有内容（第 134 轮起中间多了 1.5s 的「检查中」态） ---------- */
await h.click('#uaSearch');
await wait(300);
const L = await h.evaluate(() => {
  const card = document.querySelector('.ua-card');
  const cr = card.getBoundingClientRect();
  const q = s => card.querySelector(s);
  const cs = el => getComputedStyle(el);
  const el = q('#uaLoading');
  const btn = el.querySelector('.ua-frbtn');
  const r = el.getBoundingClientRect();
  return {
    shown: !el.hidden,
    emptyGone: q('#uaEmpty').hidden,
    h: Math.round(r.height),
    cx: Math.round(r.x + r.width / 2 - (cr.x + cr.width / 2)),
    btn: [Math.round(btn.getBoundingClientRect().width), Math.round(btn.getBoundingClientRect().height)],
    btnBg: cs(btn).backgroundColor, btnSh: cs(btn).boxShadow, btnCol: cs(btn).color,
    btnTxt: btn.textContent.trim(),
    spin: !!btn.querySelector('.ua-spin'),
    txt: el.querySelector('.ua-empty-t').textContent.trim(),
    txtOneLine: Math.round(el.querySelector('.ua-empty-t').getBoundingClientRect().height),
  };
});
ok('L1 点「智能检索」先落检查中态：空态块收起、检查块 70 高且水平居中',
  L.shown && L.emptyGone && L.h === 70 && Math.abs(L.cx) <= 1, JSON.stringify([L.shown, L.emptyGone, L.h, L.cx]));
ok('L2 检查中按钮 162×32、#F5F8FF 底 + 1px #DAE4FE、主色字、带转圈（稿 4205:39291）',
  L.btn[0] === 162 && L.btn[1] === 32 && L.btnBg === 'rgb(245, 248, 255)' &&
  /rgb\(218, 228, 254\) 0px 0px 0px 1px inset/.test(L.btnSh) && L.btnCol === 'rgb(55, 112, 247)' && L.spin,
  JSON.stringify([L.btn, L.btnBg, L.btnSh, L.btnCol, L.spin]));
ok('L3 检查中文案一行（14/22）、按钮字「正在检索设计文件」',
  L.btnTxt === '正在检索设计文件' && L.txt === '正在按工序定义检查输入，完成后将在下方为你展示结果。' && L.txtOneLine === 22,
  JSON.stringify([L.btnTxt, L.txt, L.txtOneLine]));

await wait(1600);
const C = await h.evaluate(() => {
  const card = document.querySelector('.ua-card');
  const cr = card.getBoundingClientRect();
  const q = s => card.querySelector(s);
  const box = el => { if (!el) return null; const r = el.getBoundingClientRect(); return [Math.round(r.y - cr.y), Math.round(r.width), Math.round(r.height)]; };
  const cs = el => getComputedStyle(el);
  const rows = [...card.querySelectorAll('#uaFiles .ua-file')].map(box);
  const row2 = card.querySelectorAll('#uaFiles .ua-file')[1];
  const tag = card.querySelector('.ua-tag');
  return {
    cardH: Math.round(cr.height),
    emptyGone: q('#uaEmpty').hidden,
    res: box(q('#uaResult')),
    ruleTxt: q('.ua-rule span').textContent.trim(), ruleCol: cs(q('.ua-rule span')).color,
    para: cs(q('.ua-result-t')).fontSize + '/' + cs(q('.ua-result-t')).lineHeight + ' ' + cs(q('.ua-result-t')).color,
    lis: [...q('.ua-result-t').querySelectorAll('li')].map(li => Math.round(li.getBoundingClientRect().height)),
    listStyle: cs(q('.ua-result-t')).listStyleType,
    dot: (() => { const d = getComputedStyle(q('.ua-result-t li'), '::before'); return [d.width, d.height, d.backgroundColor, d.borderRadius]; })(),
    icons: [...card.querySelectorAll('#uaFiles .ua-file-link')].map(a => {
      const u = a.querySelector('use');
      const id = u ? u.getAttribute('href').slice(1) : null;
      const sym = id ? document.getElementById(id) : null;
      const ps = sym ? [...sym.querySelectorAll('path')] : [];
      return { id: id ? '#' + id : null, fills: ps.map(p => p.getAttribute('fill')), ico: Math.round(a.querySelector('.ico').getBoundingClientRect().width) };
    }),
    linkDeco: cs(q('.ua-file-link')).textDecorationLine,
    rows, rowBg: cs(rows.length ? card.querySelector('#uaFiles .ua-file') : card).backgroundColor,
    rowSh: cs(card.querySelector('#uaFiles .ua-file')).boxShadow,
    tag: [Math.round(tag.getBoundingClientRect().width), Math.round(tag.getBoundingClientRect().height), cs(tag).backgroundColor, cs(tag).color],
    note2: cs(row2.querySelector('.ua-file-note')).color,
    warn: cs(card.querySelectorAll('#uaFiles .ua-file')[3].querySelector('.ua-file-note')).color,
    acts: [...card.querySelectorAll('#uaFiles .ua-file')[0].querySelectorAll('.ua-mini')].map(x => [Math.round(x.getBoundingClientRect().width), Math.round(x.getBoundingClientRect().height)]),
    secs: [...card.querySelectorAll('.ua-sec')].map(box),
    reqRow: box(card.querySelector('#uaReqFiles .ua-file')),
    ta: box(q('#uaTa')), taOpen: !q('#uaTa').hidden,
    manual: q('#uaManual').textContent.trim()
  };
});
ok('C1 点「智能检索」→ 空态块收起、检索结果出现', C.emptyGone && C.res !== null, JSON.stringify([C.emptyGone, C.res]));
ok('C2 检索分隔线文字「输入检索结果」#868686，说明 14/22 #1F1F1F',
  C.ruleTxt === '输入检索结果' && C.ruleCol === 'rgb(134, 134, 134)' && C.para === '14px/22px rgb(31, 31, 31)', JSON.stringify([C.ruleTxt, C.ruleCol, C.para]));
ok('C2b 说明是无序列表：两项、各一行 22、圆点 4×4 #1F1F1F（稿 858×44）',
  C.lis.length === 2 && C.lis.every(x => x === 22) && C.listStyle === 'none' &&
  C.dot[0] === '4px' && C.dot[1] === '4px' && C.dot[2] === 'rgb(31, 31, 31)' && C.dot[3] === '50%',
  JSON.stringify([C.lis, C.listStyle, C.dot]));
ok('C2c 文件行图标按类型着色：html(#3491FA) / fig(五色) / mg(#2978FF) / 链接(#3770F7)、14 宽、无下划线',
  C.icons[0].id === '#uaIcoHtml' && C.icons[0].fills[0] === '#3491FA' &&
  C.icons[1].id === '#uaIcoFig' && C.icons[1].fills.length === 5 && C.icons[1].fills.includes('#1ABCFE') && C.icons[1].fills.includes('#A259FF') &&
  C.icons[2].id === '#uaIcoMg' && C.icons[2].fills.every(f => f === '#2978FF') &&
  C.icons[3].id === '#uaIcoLink' && C.icons[3].fills.every(f => f === '#3770F7') &&
  C.icons.every(i => i.ico === 14) && C.linkDeco === 'none',
  JSON.stringify([C.icons, C.linkDeco]));
ok('C3 卡高 996（稿 4241:14362）', C.cardH === 996, String(C.cardH));
/* 行位是相对卡片顶量的：容器在 266，行落在容器内 16 / 72 / 142 / 198（间隙 4） */
ok('C4 四行设计文件在容器内 16 / 72 / 142 / 198（间隙 4），行高 52 / 66 / 52 / 66',
  JSON.stringify(C.rows.map(r => [r[0] - 266, r[2]])) === JSON.stringify([[16, 52], [72, 66], [142, 52], [198, 66]]),
  JSON.stringify(C.rows));
ok('C5 文件行白底 + 1px #EEEEEE、宽 952', C.rowBg === 'rgb(255, 255, 255)' && /rgb\(238, 238, 238\) 0px 0px 0px 1px inset/.test(C.rowSh) && C.rows.every(r => r[1] === 952), JSON.stringify([C.rowBg, C.rowSh]));
ok('C6「已读取」标签 44×20、#ECF7EC 底 + #30953B 字', C.tag[0] === 44 && C.tag[1] === 20 && C.tag[2] === 'rgb(236, 247, 236)' && C.tag[3] === 'rgb(48, 149, 59)', JSON.stringify(C.tag));
/* 第 135 轮按稿改色：不可解读 = 危险红 #F53F3F；链接待采集 = 三级文本灰 #868686（都不是橙） */
ok('C7 说明行颜色：#F53F3F（.fig 不可解读） / #868686（链接待采集）', C.note2 === 'rgb(245, 63, 63)' && C.warn === 'rgb(134, 134, 134)', C.note2 + ' / ' + C.warn);
ok('C8 三个操作键 50×28', C.acts.length === 3 && C.acts.every(a => a[0] === 50 && a[1] === 28), JSON.stringify(C.acts));
ok('C9 两区块 232 / 642；需求块多出 PRD 文件行与 128 高文本域',
  C.secs[0][0] === 232 && C.secs[1][0] === 642 && C.reqRow !== null && C.reqRow[2] === 52 && C.ta !== null && C.ta[2] === 128 && C.taOpen && C.manual === '收起',
  JSON.stringify([C.secs, C.reqRow, C.ta, C.taOpen, C.manual]));

/* ---------- D 交互 ---------- */
await h.click('#uaManual');
await wait(250);
const D1 = await h.evaluate(() => ({ open: !document.getElementById('uaTa').hidden, txt: document.getElementById('uaManual').textContent.trim() }));
ok('D1「收起」→ 文本域折叠、按钮回到「手动补充」', !D1.open && D1.txt === '手动补充', JSON.stringify(D1));
await h.click('#uaManual');
await wait(250);
ok('D2 再点「手动补充」→ 文本域展开', await h.evaluate(() => !document.getElementById('uaTa').hidden));

/* 第 134 轮：「手动补充」是标准次要按钮、文本域字体跟正文一致、URL 焦点不画双框 */
await h.mouse.move(0, 0);          /* 鼠标别停在按钮上，否则量到的是 hover 底色 */
await wait(150);
const D2b = await h.evaluate(() => {
  const man = document.getElementById('uaManual');
  const cs = getComputedStyle(man);
  const r = man.getBoundingClientRect();
  const ta = document.querySelector('#uaTa textarea');
  const tc = getComputedStyle(ta);
  const bodyF = getComputedStyle(document.body).fontFamily;
  return {
    box: [Math.round(r.width), Math.round(r.height)],
    bg: cs.backgroundColor, sh: cs.boxShadow, col: cs.color, fs: cs.fontSize + '/' + cs.lineHeight,
    radius: cs.borderRadius, txt: man.textContent.trim(),
    taFs: tc.fontFamily === bodyF ? 'inherit' : tc.fontFamily, taSize: tc.fontSize + '/' + tc.lineHeight,
    taPad: tc.paddingTop + '/' + tc.paddingLeft, taH: Math.round(ta.getBoundingClientRect().height),
  };
});
ok('D2b「收起」按钮 32 高、白底 1px #E5E5E5、14/22 #1F1F1F',
  D2b.box[1] === 32 && D2b.bg === 'rgb(255, 255, 255)' && /rgb\(229, 229, 229\) 0px 0px 0px 1px inset/.test(D2b.sh) &&
  D2b.col === 'rgb(31, 31, 31)' && D2b.fs === '14px/22px' && D2b.radius === '4px' && D2b.txt === '收起',
  JSON.stringify(D2b));
ok('D2c 文本域字体继承正文（不是 mono）、14/22、内距 12、高 128',
  D2b.taFs === 'inherit' && D2b.taSize === '14px/22px' && D2b.taPad === '12px/12px' && D2b.taH === 128,
  JSON.stringify([D2b.taFs, D2b.taSize, D2b.taPad, D2b.taH]));

const D2d = await h.evaluate(async () => {
  const w = document.querySelector('#uaFiles ~ .ua-up .ua-url') || document.querySelector('.ua-up .ua-url');
  const i = w.querySelector('input');
  const before = getComputedStyle(w, '::after').boxShadow;
  i.focus();
  await new Promise(r => setTimeout(r, 220));
  const after = getComputedStyle(w, '::after').boxShadow;
  const out = getComputedStyle(i).outlineStyle;
  const addBl = getComputedStyle(w.querySelector('.ua-add')).borderLeftWidth;
  i.blur();
  return { before, after, out, addBl };
});
ok('D2d URL 框焦点：容器描边转主色、input 自身无 outline、仍留「添加」左侧分隔',
  /rgb\(229, 229, 229\) 0px 0px 0px 1px inset/.test(D2d.before) &&
  /rgb\(55, 112, 247\) 0px 0px 0px 1px inset/.test(D2d.after) && D2d.out === 'none' && D2d.addBl === '1px',
  JSON.stringify(D2d));

const d3 = await h.evaluate(async () => {
  const first = document.querySelector('#uaFiles [data-ua="remove"]');
  first.click();
  await new Promise(r => setTimeout(r, 120));
  const n = document.querySelectorAll('#uaFiles .ua-file').length;
  const empty = !document.getElementById('uaFilesEmpty').hidden;
  return { n, empty };
});
ok('D3 点「移除」→ 少一行、且不显示空占位', d3.n === 3 && !d3.empty, JSON.stringify(d3));

await h.click('#uaBack');
await wait(350);
const D4 = await h.evaluate(() => ({ s1: !document.getElementById('ugStep1').hidden, f1: !document.getElementById('ugFoot1').hidden }));
ok('D4「上一步」回到第一步、底栏换回主键', D4.s1 && D4.f1, JSON.stringify(D4));

/* 第 147 轮：去掉「跳过准备，直接执行工序」；分辨率改成必填（没选 → toast 提醒、不放行） */
await h.click('#ugNext');
await wait(300);
const D5 = await h.evaluate(() => ({ skip: !!document.getElementById('uaSkip') }));
ok('D5 底栏不再有「跳过准备，直接执行工序」', D5.skip === false, JSON.stringify(D5));

const D5b = await h.evaluate(() => {
  const cb = document.querySelector('#ugRes .ug-res-row[data-res="web"] input[type="checkbox"]');
  cb.checked = false; cb.dispatchEvent(new Event('change', { bubbles: true }));
  return true;
});
await h.click('#ugNext');
await wait(300);
const D5c = await h.evaluate(() => ({
  toasts: [...document.querySelectorAll('.semi-toast')].map(t => t.textContent),
  s1: !document.getElementById('ugStep1').hidden,
}));
ok('D5b 未选分辨率点「下一步」→ toast 提醒且停在第一步', D5c.s1 && D5c.toasts.some(t => /分辨率/.test(t)), JSON.stringify(D5c));
await h.evaluate(() => {
  const cb = document.querySelector('#ugRes .ug-res-row[data-res="web"] input[type="checkbox"]');
  cb.checked = true; cb.dispatchEvent(new Event('change', { bubbles: true }));
});

/* 开始生成 → 生成页 */
await h.goto('file:///' + BASE + '/cecoder-ui.html?id=0', { waitUntil: 'load' });
await wait(800);
await h.click('#ugNext');
await wait(300);
await h.click('#uaStart');
await wait(700);
ok('D6「开始生成 UI 页面」→ cecoder-uigen.html', /cecoder-uigen\.html/.test(h.url().split('/').pop()), h.url().split('/').pop());

ok('E1 全程无 JS 报错', errs.length === 0, JSON.stringify(errs.slice(0, 3)));

await b.close();
console.log(`\n${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
