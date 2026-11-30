/* 第 131 轮验收：UI 设计页 ug-card 按稿重排（MasterGo file 193158744355579 / page 3395:68542 / layer 4241:14373）
   新结构（1024 宽卡）：
   · 卡头：「第一步：页面基础设置」24/24·500 + 「确认设计系统、生成终端与网页宽度。」20/20·400 #6B6B6B（原 16/12）
   · 区块一「页面分辨率」：标题 16/24·500 + 说明 12/20·#6B6B6B，下面两行
       - 网页端（复选框 14）＋「分辨率：」＋ 1280px / 1440px / 1920px
       - 手机端（复选框 14）＋「分辨率：」＋ 440x956 (适配 iPhone) / 412x915 (适配 Android)
     两行各自独立：勾了本行才启用本行的分辨率，没勾则整行置灰（文字 #A9A9A9、radio 圈 #F2F2F2）且 disabled
   · 分隔线 #EEEEEE
   · 区块二「设计系统」：标题 + 说明，下面 4 列 234×112 卡（Cecoder / Arco / Ant / TDesign / Semi，第 2 行只放 Semi）
     卡片 logo 是 4 条 10×40 色块；选中卡 #F5F8FF 底 + 1.6px 主色描边 + 蓝字；未选白底 1px #EEEEEE */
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

/* 1920 宽 → 内容列 1024，正好 4 列（234×4 + 16×3 = 984，再各留 20 内距） */
await h.setViewport({ width: 1920, height: 1200, deviceScaleFactor: 1 });
await h.goto('file:///' + BASE + '/cecoder-ui.html?id=0', { waitUntil: 'load' });
await wait(1200);

/* ---------- A 卡头 ---------- */
const A = await h.evaluate(() => {
  const q = s => document.querySelector(s);
  const cs = e => getComputedStyle(e);
  const card = q('.ug-card').getBoundingClientRect();
  const ch = q('.ug-ch').getBoundingClientRect();
  const ct = q('.ug-ct'), csx = q('.ug-cs');
  const sysBox = q('.ug-sys').getBoundingClientRect();
  const cards = [...document.querySelectorAll('.ug-scard')].map(c => {
    const r = c.getBoundingClientRect(), st = cs(c);
    return {
      sys: c.dataset.sys, name: c.querySelector('.ug-sname').textContent.trim(),
      on: c.classList.contains('is-on'),
      rel: [Math.round(r.x - sysBox.x), Math.round(r.y - sysBox.y)],
      box: [Math.round(r.width), Math.round(r.height)],
      bg: st.backgroundColor, sh: st.boxShadow,
      bars: [...c.querySelectorAll('.ug-sico i')].map(i => Math.round(i.getBoundingClientRect().width) + 'x' + Math.round(i.getBoundingClientRect().height)).join(','),
      barColors: [...c.querySelectorAll('.ug-sico i')].map(i => cs(i).backgroundColor).join('|'),
      icoSh: cs(c.querySelector('.ug-sico')).boxShadow, icoR: cs(c.querySelector('.ug-sico')).borderRadius
    };
  });
  return {
    cardW: Math.round(card.width), chH: Math.round(ch.height), chBg: cs(q('.ug-ch')).backgroundColor,
    ctTxt: ct.textContent.trim(), ctFs: cs(ct).fontSize + '/' + cs(ct).lineHeight + '/' + cs(ct).fontWeight,
    csTxt: csx.textContent.trim(), csFs: cs(csx).fontSize + '/' + cs(csx).lineHeight, csCol: cs(csx).color,
    stepGone: !q('.ug-step'),
    cards,
    btTxt: [...document.querySelectorAll('.ug-bt')].map(e => e.textContent.trim()),
    bsTxt: [...document.querySelectorAll('.ug-bs')].map(e => e.textContent.trim())
  };
});
ok('A1 主卡 1024 宽、卡头 78 高 #F7F7F7', A.cardW === 1024 && A.chH === 78 && A.chBg === 'rgb(247, 247, 247)', JSON.stringify([A.cardW, A.chH, A.chBg]));
/* 第 132 轮：卡头字号回到稿面 —— 标题 16/24·500（稿里 160×24），副标题 12/20 */
ok('A2 卡头标题「第一步：页面基础设置」16/24·500', A.ctTxt === '第一步：页面基础设置' && A.ctFs === '16px/24px/500', A.ctTxt + ' ' + A.ctFs);
ok('A3 卡头副标题「确认设计系统、生成终端与网页宽度。」12/20·#6B6B6B', A.csTxt === '确认设计系统、生成终端与网页宽度。' && A.csFs === '12px/20px' && A.csCol === 'rgb(107, 107, 107)', A.csTxt + ' ' + A.csFs + ' ' + A.csCol);
ok('A4 卡头不再有「第 1 / 2 步」药丸', A.stepGone === true);

/* ---------- B 页面分辨率 ---------- */
const read = () => h.evaluate(() => {
  const rows = [...document.querySelectorAll('.ug-res-row')];
  return {
    heads: [...document.querySelectorAll('.ug-bh')].map(x => ({
      t: x.querySelector('.ug-bt').textContent.trim(),
      s: x.querySelector('.ug-bs').textContent.trim()
    })),
    rows: rows.map(r => ({
      res: r.dataset.res,
      off: r.classList.contains('is-off'),
      h: Math.round(r.getBoundingClientRect().height),
      cb: r.querySelector('.ug-cbx input').checked,
      cbW: Math.round(r.querySelector('.ug-box').getBoundingClientRect().width),
      labels: [...r.querySelectorAll('.cg-radio')].map(x => x.textContent.trim()),
      checked: [...r.querySelectorAll('.cg-radio input')].map(i => i.checked),
      dis: [...r.querySelectorAll('.cg-radio input')].map(i => i.disabled),
      dotW: Math.round(r.querySelector('.cg-dot').getBoundingClientRect().width),
      dotSh: getComputedStyle(r.querySelector('.cg-dot')).boxShadow,
      lCol: getComputedStyle(r.querySelector('.ug-res-l')).color,
      tCol: getComputedStyle(r.querySelector('.cg-radio')).color,
      /* 第 132 轮：复选框的「手机端」按稿始终是正文色，置灰只落在分辨率上 */
      cbCol: getComputedStyle(r.querySelector('.ug-cbx .ug-txt')).color,
      vsep: (() => { const v = r.querySelector('.ug-vsep'); if (!v) return null; const c = getComputedStyle(v); return [Math.round(v.getBoundingClientRect().width), Math.round(v.getBoundingClientRect().height), c.backgroundColor]; })(),
      subCol: (() => { const sb = r.querySelector('.ug-rd-sub'); return sb ? getComputedStyle(sb).color : null; })()
    })),
    sep: (() => { const s = document.querySelector('.ug-sep'); const c = getComputedStyle(s); return [Math.round(s.getBoundingClientRect().height), c.backgroundColor]; })()
  };
});
const B0 = await read();
ok('B1 两个区块标题：页面分辨率 / 设计系统（各带 12/20 说明）',
  JSON.stringify(B0.heads.map(x => x.t)) === JSON.stringify(['页面分辨率', '设计系统']) &&
  B0.heads[0].s === '选择你要生成的页面分辨率' && B0.heads[1].s === '为页面选定一种视觉和交互表达体系',
  JSON.stringify(B0.heads));
ok('B2 两行：网页端 3 个分辨率、手机端 2 个，行高 22', B0.rows.length === 2 && B0.rows[0].labels.length === 3 && B0.rows[1].labels.length === 2 && B0.rows.every(r => r.h === 22), JSON.stringify(B0.rows.map(r => r.labels)));
ok('B3 网页端选项 = 1280px / 1440px / 1920px，默认 1440 选中', JSON.stringify(B0.rows[0].labels) === JSON.stringify(['1280px', '1440px', '1920px']) && B0.rows[0].checked.join() === 'false,true,false', JSON.stringify(B0.rows[0]));
ok('B4 手机端选项 = 440x956 (适配 iPhone) / 412x915 (适配 Android)', JSON.stringify(B0.rows[1].labels) === JSON.stringify(['440x956 (适配 iPhone)', '412x915 (适配 Android)']), JSON.stringify(B0.rows[1].labels));
ok('B5 默认：网页端勾选、1440 可选', B0.rows[0].cb === true && !B0.rows[0].off && B0.rows[0].dis.every(d => d === false), JSON.stringify(B0.rows[0]));
ok('B6 默认：手机端未勾、分辨率区置灰（字 #A9A9A9、圈 #F2F2F2）且 disabled，但「手机端」仍是正文色',
  B0.rows[1].cb === false && B0.rows[1].off && B0.rows[1].lCol === 'rgb(169, 169, 169)' && B0.rows[1].tCol === 'rgb(169, 169, 169)' && /rgb\(242, 242, 242\)/.test(B0.rows[1].dotSh) && B0.rows[1].dis.every(Boolean) && B0.rows[1].cbCol === 'rgb(31, 31, 31)',
  JSON.stringify(B0.rows[1]));
ok('B7 勾选框 / 单选框都是 14×14', B0.rows.every(r => r.cbW === 14) && B0.rows[0].dotW === 14, JSON.stringify(B0.rows.map(r => [r.cbW, r.dotW])));
ok('B8 分隔线 1px #EEEEEE 在分辨率区与设计系统区之间', B0.sep[0] === 1 && B0.sep[1] === 'rgb(238, 238, 238)', JSON.stringify(B0.sep));
/* 第 132 轮：复选框与「分辨率：」之间补 1×16 的竖线（稿 直线 114/116 · @color-border-2 #E5E5E5） */
ok('B8b 两行都在复选框后补了 1×16 的竖线 #E5E5E5', B0.rows.every(r => r.vsep && r.vsep[0] === 1 && r.vsep[1] === 16 && r.vsep[2] === 'rgb(229, 229, 229)'), JSON.stringify(B0.rows.map(r => r.vsep)));
/* 第 132 轮：括号里的适配说明淡一档（@color-text-4 #A9A9A9） */
ok('B8c「(适配 iPhone) / (适配 Android)」比尺寸本身淡（#A9A9A9）', B0.rows[1].subCol === 'rgb(169, 169, 169)', String(B0.rows[1].subCol));
/* 第 132 轮：单选改用 .cg-radio 组件（14px 圆点 + 组件自身的 hover/选中/禁用态） */
ok('B8d 分辨率用的是 .cg-radio 组件（不是自造的 .ug-rd）', await h.evaluate(() => document.querySelectorAll('.ug-res-opts .cg-radio').length) === 5 && await h.evaluate(() => document.querySelectorAll('.ug-rd, .ug-dot').length) === 0);

/* 勾手机端 → 解禁并自动落到第一个选项 */
await h.evaluate(() => { const i = document.querySelectorAll('.ug-res-row')[1].querySelector('.ug-cbx input'); i.checked = true; i.dispatchEvent(new Event('change', { bubbles: true })); });
await wait(200);
const B1 = await read();
ok('B9 勾「手机端」后该行恢复深色、两个分辨率解禁', !B1.rows[1].off && B1.rows[1].lCol === 'rgb(107, 107, 107)' && B1.rows[1].dis.every(d => d === false), JSON.stringify(B1.rows[1]));
ok('B10 解禁后自动选中第一个（440x956）', B1.rows[1].checked.join() === 'true,false', JSON.stringify(B1.rows[1].checked));

/* 取消网页端 → 该行回到置灰 */
await h.evaluate(() => { const i = document.querySelectorAll('.ug-res-row')[0].querySelector('.ug-cbx input'); i.checked = false; i.dispatchEvent(new Event('change', { bubbles: true })); });
await wait(200);
const B2 = await read();
ok('B11 取消「网页端」后该行置灰且三个分辨率禁用', B2.rows[0].off && B2.rows[0].dis.every(Boolean) && B2.rows[0].lCol === 'rgb(169, 169, 169)', JSON.stringify(B2.rows[0]));
await h.evaluate(() => { const i = document.querySelectorAll('.ug-res-row')[0].querySelector('.ug-cbx input'); i.checked = true; i.dispatchEvent(new Event('change', { bubbles: true })); });
await wait(200);

/* ---------- C 设计系统 ---------- */
ok('C1 五张卡都是 234×112', A.cards.length === 5 && A.cards.every(c => c.box[0] === 234 && c.box[1] === 112), JSON.stringify(A.cards.map(c => c.box)));
ok('C2 顺序 Cecoder / Arco / Ant / TDesign / Semi',
  JSON.stringify(A.cards.map(c => c.name)) === JSON.stringify(['Cecoder 设计系统', 'Arco Design', 'Ant Design', 'TDesign', 'Semi Design']),
  JSON.stringify(A.cards.map(c => c.name)));
ok('C3 1024 宽下 4 列：(0,0)(250,0)(500,0)(750,0) + 第 2 行 (0,128)',
  JSON.stringify(A.cards.map(c => c.rel)) === JSON.stringify([[0, 0], [250, 0], [500, 0], [750, 0], [0, 128]]),
  JSON.stringify(A.cards.map(c => c.rel)));
const on = A.cards.find(c => c.on), off = A.cards.find(c => !c.on);
ok('C4 只有 Cecoder 是选中态', on && on.sys === 'cecoder' && A.cards.filter(c => c.on).length === 1, JSON.stringify(A.cards.map(c => c.sys + ':' + c.on)));
ok('C5 选中卡：#F5F8FF 底 + 1.6px 主色描边', on.bg === 'rgb(245, 248, 255)' && /rgb\(55, 112, 247\) 0px 0px 0px 1.6px inset/.test(on.sh), on.bg + ' ' + on.sh);
ok('C6 未选中卡：白底 1px #EEEEEE', off.bg === 'rgb(255, 255, 255)' && /rgb\(238, 238, 238\) 0px 0px 0px 1px inset/.test(off.sh), off.bg + ' ' + off.sh);
ok('C7 卡片 logo = 4 条 10×40 色块', A.cards.every(c => /^(10x40,){3}10x40$/.test(c.bars)), JSON.stringify(A.cards.map(c => c.bars)));
/* 第 132 轮：色条容器补 1px 外描边 #E5E5E5（稿 容器 2483 · strokeAlign=outside） */
ok('C7b 色条容器有 1px 外描边 #E5E5E5（4px 圆角）', A.cards.every(c => /rgb\(229, 229, 229\) 0px 0px 0px 1px/.test(c.icoSh) && c.icoR === '4px'), JSON.stringify(A.cards.map(c => [c.icoSh, c.icoR])));
ok('C8 Cecoder 色块 = 白 / #D9DEE7 / #111111 / #1578FF',
  A.cards[0].barColors === 'rgb(255, 255, 255)|rgb(217, 222, 231)|rgb(17, 17, 17)|rgb(21, 120, 255)',
  A.cards[0].barColors);

/* ---------- D 交互：点卡切换选中 ---------- */
await h.evaluate(() => document.querySelectorAll('.ug-scard')[1].querySelector('[data-pick]').click());
await wait(300);
const D1 = await h.evaluate(() => ({
  ons: [...document.querySelectorAll('.ug-scard')].map(c => c.dataset.sys + ':' + c.classList.contains('is-on')),
  btns: [...document.querySelectorAll('.ug-scard')].map(c => c.querySelector('[data-pick]').textContent.trim())
}));
ok('D1 点 Arco「选用」→ 选中迁移、按钮文案互换',
  D1.ons.join() === 'cecoder:false,arco:true,antd:false,tdesign:false,semi:false' && D1.btns[1] === '已选' && D1.btns[0] === '选用',
  JSON.stringify(D1));

ok('E1 全程无 JS 报错', errs.length === 0, JSON.stringify(errs.slice(0, 3)));

await b.close();
console.log(`\n${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
