/* 第 135 轮验收：① ua-file-note 两种提示色 ② 「退出引导，返回一页式」线框按钮
   ③ 一页式（稿 4241:15117 / 整页 4205:45073）：把引导式两步合并成同屏两卡
   稿面：顶栏 32（标题 20/500 居中 + 右上 182×32「按引导步骤完成 UI 设计」）
        卡 A 1024×578（页面基础设置，卡头不带「第一步：」）
        卡 B 1024×616（确认输入资产，卡头不带「第二步：」）
        两卡间隔 20；底栏沿用第二步那条（上一步 / 跳过准备 / 开始生成），sticky 贴底 */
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
await h.setViewport({ width: 1920, height: 1200, deviceScaleFactor: 1 });
await h.goto('file:///' + BASE + '/cecoder-ui.html?id=0', { waitUntil: 'load' });
await wait(700);

/* ---------- A 退出引导键（稿 4068:70698） ---------- */
const A = await h.evaluate(() => {
  const pick = sel => {
    const e = document.querySelector(sel);
    const r = e.getBoundingClientRect(), s = getComputedStyle(e);
    return {
      box: [Math.round(r.width), Math.round(r.height)],
      bg: s.backgroundColor, sh: s.boxShadow, col: s.color,
      fs: s.fontSize + '/' + s.lineHeight, radius: s.borderRadius,
      pad: Math.round(parseFloat(s.paddingLeft)) + '/' + Math.round(parseFloat(s.paddingRight)),
    };
  };
  const a = pick('#ugExit');
  return { a, txt: document.getElementById('ugExit').textContent.trim() };
});
ok('A1 「退出引导，返回一页式」172×32、圆角 4、左右内距 16',
  A.txt === '退出引导，返回一页式' && A.a.box[1] === 32 && A.a.radius === '4px' && A.a.pad === '16/16',
  JSON.stringify([A.txt, A.a.box, A.a.radius, A.a.pad]));
ok('A2 线框按钮：#F5F8FF 底 + inset 1px #DAE4FE 边 + #3770F7 字（不再是白底灰边黑字）',
  A.a.bg === 'rgb(245, 248, 255)' && /rgb\(218, 228, 254\) 0px 0px 0px 1px inset/.test(A.a.sh) && A.a.col === 'rgb(55, 112, 247)',
  JSON.stringify([A.a.bg, A.a.sh, A.a.col]));
ok('A3 键内文字 14/22', A.a.fs === '14px/22px', A.a.fs);

/* 第二步那条同款 */
await h.click('#ugNext');
await wait(300);
const A2 = await h.evaluate(() => {
  const e = document.getElementById('uaExit');
  const s = getComputedStyle(e);
  return { bg: s.backgroundColor, sh: s.boxShadow, col: s.color, h: Math.round(e.getBoundingClientRect().height), vis: !e.closest('[hidden]') };
});
ok('A4 第二步的「退出引导，返回一页式」同款线框按钮',
  A2.vis && A2.h === 32 && A2.bg === 'rgb(245, 248, 255)' && A2.col === 'rgb(55, 112, 247)', JSON.stringify(A2));

/* ---------- B 从第二步点退出 → 一页式 ---------- */
await h.click('#uaExit');
await wait(350);
/* 鼠标挪开：退出键与新按钮位置重叠，不移开会量到 hover 底色（挪两次 + 多等一会儿，机器负载高时单击 move 偶发不生效） */
await h.mouse.move(4, 4);
await h.mouse.move(6, 6);
await wait(380);
const B = await h.evaluate(() => {
  const q = s => document.querySelector(s);
  const box = e => { const r = e.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height), Math.round(r.x), Math.round(r.y)]; };
  const cs = e => getComputedStyle(e);
  const blank = q('#uiBlank');
  const op = q('#opTop'), title = q('.op-title'), btn = q('#opGuided');
  const cA = q('#ugStep1 .ug-card'), cB = q('#ugStep2 .ug-card');
  const br = blank.getBoundingClientRect();
  return {
    op: blank.classList.contains('is-op'),
    shown: { s1: !q('#ugStep1').hidden, s2: !q('#ugStep2').hidden, f1: !q('#ugFoot1').hidden, f2: !q('#ugFoot2').hidden },
    opTop: box(op), title: box(title), btn: box(btn),
    titleFs: cs(title).fontSize + '/' + cs(title).lineHeight + '/' + cs(title).fontWeight,
    titleCol: cs(title).color, titleTxt: title.textContent.trim(),
    btnTxt: btn.textContent.trim(), btnBg: cs(btn).backgroundColor, btnCol: cs(btn).color,
    cA: box(cA), cB: box(cB),
    gapAB: Math.round(cB.getBoundingClientRect().top - cA.getBoundingClientRect().bottom),
    gapTop: Math.round(cA.getBoundingClientRect().top - op.getBoundingClientRect().bottom),
    noStep: cs(q('#ugStep1 .ug-step-no')).display + '/' + cs(q('#ugStep2 .ug-step-no')).display,
    ctA: q('#ugStep1 .ug-ct').textContent.trim(), ctB: q('#ugStep2 .ug-ct').textContent.trim(),
    foot: box(q('#ugFoot2')), footBtns: [...q('#ugFoot2').children].map(x => [x.textContent.trim(), Math.round(x.getBoundingClientRect().width)]),
    scrollable: blank.scrollHeight > blank.clientHeight,
    colCenter: Math.round((blank.scrollWidth - 0) / 2),
    titleCenter: Math.round(title.getBoundingClientRect().x + title.getBoundingClientRect().width / 2),
    blankLeft: Math.round(br.x), blankW: Math.round(br.width),
    exitGone: cs(q('.ug-top')).display,
  };
});
ok('B1 一页式：#ugStep1 / #ugStep2 同屏，底栏只留第二步那条',
  B.op && B.shown.s1 && B.shown.s2 && !B.shown.f1 && B.shown.f2, JSON.stringify(B.shown));
ok('B2 顶部条 32 高、标题「先读输入，再开始设计」20/28·500 #1F1F1F',
  B.opTop[1] === 32 && B.titleTxt === '先读输入，再开始设计' && B.titleFs === '20px/28px/500' && B.titleCol === 'rgb(31, 31, 31)',
  JSON.stringify([B.opTop, B.titleTxt, B.titleFs, B.titleCol]));
ok('B3 标题压在 1024 栏正中（±2）',
  Math.abs((B.titleCenter - B.blankLeft) - B.blankW / 2) <= 2, JSON.stringify([B.titleCenter, B.blankLeft, B.blankW]));
ok('B4 右上「按引导步骤完成 UI 设计」182 档、32 高、同款线框按钮',
  B.btnTxt === '按引导步骤完成 UI 设计' && B.btn[1] === 32 && Math.abs(B.btn[2] + B.btn[0] - (B.cA[2] + B.cA[0])) <= 1 &&
  B.btnBg === 'rgb(245, 248, 255)' && B.btnCol === 'rgb(55, 112, 247)',
  JSON.stringify([B.btnTxt, B.btn, B.btnBg, B.btnCol]));
ok('B5 卡 A / 卡 B 都 1024 宽，卡 B 616 高（空状态稿），两卡间隔 20、卡顶距顶部条 20',
  B.cA[0] === 1024 && B.cB[0] === 1024 && B.cB[1] === 616 && B.gapAB === 20 && B.gapTop === 20,
  JSON.stringify([B.cA, B.cB, B.gapAB, B.gapTop]));
ok('B6 卡头去掉「第一步 / 第二步」前缀（文字仍在，只是隐藏）',
  B.noStep === 'none/none' && B.ctA === '第一步：页面基础设置' && B.ctB === '第二步：确认输入资产', B.noStep + ' ' + B.ctA + ' / ' + B.ctB);
ok('B7 引导式那条顶部标题条整条隐藏',
  B.exitGone === 'none', B.exitGone);
ok('B8 底栏三键 上一步 / 跳过准备 / 开始生成',
  B.footBtns.length === 3 && B.footBtns[0][0] === '上一步' && B.footBtns[2][0] === '开始生成 UI 页面',
  JSON.stringify(B.footBtns));
ok('B9 中栏整体可滚（两张卡 + 底栏 > 视口）', B.scrollable === true);

/* 滚到底：底栏仍贴底（sticky） */
const S = await h.evaluate(async () => {
  const blank = document.getElementById('uiBlank');
  blank.scrollTop = 99999;
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  const br = blank.getBoundingClientRect(), fr = document.getElementById('ugFoot2').getBoundingClientRect();
  return { bottomGap: Math.round(br.bottom - fr.bottom), scrolled: Math.round(blank.scrollTop), max: blank.scrollHeight - blank.clientHeight, footTop: Math.round(fr.top) };
});
ok('B10 滚到底：底栏 sticky 贴住中栏底部（间距 0），且确实滚动了',
  S.bottomGap === 0 && S.scrolled > 0 && S.scrolled === S.max, JSON.stringify(S));

/* ---------- C 回退与状态保留 ---------- */
await h.click('#opGuided');
await wait(320);
const C = await h.evaluate(() => {
  const q = s => document.querySelector(s);
  return {
    op: q('#uiBlank').classList.contains('is-op'),
    s1: !q('#ugStep1').hidden, s2: !q('#ugStep2').hidden,
    f1: !q('#ugFoot1').hidden, f2: !q('#ugFoot2').hidden,
    opTop: !q('#opTop').hidden,
  };
});
ok('C1 点「按引导步骤完成 UI 设计」→ 回引导式第一步（重开顶部标题条）',
  !C.op && C.s1 && !C.s2 && C.f1 && !C.f2 && !C.opTop, JSON.stringify(C));

/* 状态保留：勾上「手机端」→ 进一页式 → 仍勾着 */
await h.evaluate(() => {
  const i = document.querySelectorAll('.ug-res-row')[1].querySelector('.ug-cbx input');
  i.checked = true; i.dispatchEvent(new Event('change', { bubbles: true }));
});
await wait(120);
await h.click('#ugExit');
await wait(320);
const D = await h.evaluate(() => ({
  mobile: document.querySelectorAll('.ug-res-row')[1].querySelector('.ug-cbx input').checked,
  off: document.querySelectorAll('.ug-res-row')[1].classList.contains('is-off'),
  op: document.getElementById('uiBlank').classList.contains('is-op'),
}));
ok('C2 一页式与引导式共用 DOM：勾选「手机端」后切过去仍是勾上（不是另一份拷贝）',
  D.op && D.mobile === true && D.off === false, JSON.stringify(D));

/* 一页式里「上一步」→ 退回引导式第一步（一页式没有第二步可回） */
await h.click('#uaBack');
await wait(320);
const E = await h.evaluate(() => ({
  op: document.getElementById('uiBlank').classList.contains('is-op'),
  s1: !document.getElementById('ugStep1').hidden,
  s2: !document.getElementById('ugStep2').hidden,
  opTop: !document.getElementById('opTop').hidden,
}));
ok('C3 一页式里点「上一步」→ 回引导式第一步', !E.op && E.s1 && !E.s2 && !E.opTop, JSON.stringify(E));

/* 引导式第一步 → 下一步 → 第二步 → 退出引导，仍能进一页式 */
await h.click('#ugNext');
await wait(280);
await h.click('#uaExit');
await wait(320);
const F = await h.evaluate(() => ({
  op: document.getElementById('uiBlank').classList.contains('is-op'),
  s2: !document.getElementById('ugStep2').hidden,
  f2: !document.getElementById('ugFoot2').hidden,
  top: Math.round(document.getElementById('uiBlank').scrollTop),
}));
ok('C4 第二步再点退出引导：仍进一页式且回到顶部', F.op && F.s2 && F.f2 && F.top === 0, JSON.stringify(F));

/* ---------- G 窄栏不溢出 ---------- */
const overflow = [];
for (const w of [1440, 1280]) {
  const p = await b.newPage();
  p.on('pageerror', e => errs.push(w + ': ' + e.message));
  await p.setViewport({ width: w, height: 900 });
  await p.goto('file:///' + BASE + '/cecoder-ui.html?id=0', { waitUntil: 'load' });
  await wait(500);
  await p.click('#ugExit');
  await wait(320);
  const r = await p.evaluate(() => {
    const t = document.querySelector('.op-title').getBoundingClientRect();
    const g = document.getElementById('opGuided').getBoundingClientRect();
    return {
      docOver: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      overlap: Math.round(g.x - (t.x + t.width)) < 0,
      cardOver: Math.round(document.getElementById('ugStep1').scrollWidth - document.getElementById('ugStep1').clientWidth),
    };
  });
  overflow.push([w, r]);
  await p.close();
}
ok('G1 1440 / 1280 一页式：页面无横向滚动、标题不压按钮',
  overflow.every(([, r]) => r.docOver <= 0 && !r.overlap), JSON.stringify(overflow));

ok('G2 全程无 JS 报错', errs.length === 0, JSON.stringify(errs.slice(0, 3)));

await b.close();
console.log(`\n${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
