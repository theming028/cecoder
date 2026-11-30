/* 第 134 轮验收：换页时 task-tabs / ui-tabs 不再闪动
   病根：.is-steps-off 是记忆态（localStorage.cecoder.stepsOff），以前要等 body 末尾的 app.js
   才补类 —— 首帧先按展开态（top:131）画好，随后才收起来（top:44），`.task-tabs` 自己带
   `transition: top .26s`，于是每次换页页签条都往上滑 87px。
   修法：在 panel-main 解析出来时就用内联脚本落类，首帧即终态。
   这里直接盯 transitionrun 事件：修好后一次都不该有。 */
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
await h.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });

await h.goto('file:///' + BASE + '/cecoder-task.html?id=0', { waitUntil: 'load' });
await wait(600);

async function probe(file, stepsOff) {
  await h.evaluate(v => localStorage.setItem('cecoder.stepsOff', v), stepsOff);
  await h.evaluateOnNewDocument(() => {
    window.__tabTrans = 0;
    window.__frames = [];
    const t0 = performance.now();
    document.addEventListener('transitionrun', e => {
      if (e.target && e.target.classList && e.target.classList.contains('task-tabs')) window.__tabTrans++;
    }, true);
    const tick = () => {
      const tabs = document.querySelector('.task-tabs');
      if (tabs) {
        const main = document.querySelector('.panel-main');
        window.__frames.push({
          t: Math.round(performance.now() - t0),
          top: getComputedStyle(tabs).top,
          rectTop: Math.round(tabs.getBoundingClientRect().top),
          off: !!(main && main.classList.contains('is-steps-off')),
        });
      }
      if (performance.now() - t0 < 700) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  await h.goto('file:///' + BASE + '/' + file, { waitUntil: 'load' });
  await wait(900);
  return h.evaluate(() => ({ trans: window.__tabTrans, frames: window.__frames }));
}

const a = await probe('cecoder-task.html?id=0', '1');
ok('A1 任务页·工序条收起态：首帧就是 top:44，且 .is-steps-off 已在（不再从 131 滑下来）',
  a.frames.length >= 1 && a.frames[0].top === '44px' && a.frames[0].off &&
  a.frames.every(f => f.top === '44px'), JSON.stringify([a.frames[0], a.frames.length]));
ok('A2 任务页·页签条 0 次 top 过渡', a.trans === 0, String(a.trans));

const c = await probe('cecoder-ui.html?id=0', '1');
ok('A3 UI 设计页·首帧 top:44、页签条位置全程不动、0 次过渡',
  c.frames.length >= 1 && c.frames.every(f => f.top === '44px') && c.trans === 0,
  JSON.stringify([c.frames[0], c.trans]));

const e = await probe('cecoder-ui.html?id=0', '0');
ok('A4 展开态（默认）：首帧 131，也不该有任何过渡',
  e.frames.length >= 1 && e.frames.every(f => f.top === '131px' && !f.off) && e.trans === 0,
  JSON.stringify([e.frames[0], e.trans]));

/* 恢复默认，免得影响后续人工看页面 */
await h.evaluate(() => localStorage.setItem('cecoder.stepsOff', '0'));
ok('B1 全程无 JS 报错', errs.length === 0, JSON.stringify(errs.slice(0, 3)));

await b.close();
console.log(`\n${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
