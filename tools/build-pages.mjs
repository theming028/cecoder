/* 交付版：路径改为运行时推断（在项目根目录执行 node tools/xxx.mjs 即可） */
const BASE = (process.env.CECODER_ROOT || process.cwd()).replace(/\\/g, '/');
import fs from 'node:fs';
import path from 'node:path';

const ROOT = BASE;
const R = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

const P = {
  top: R('src/top.html'),
  drawer: R('src/drawer.html'),
  panelmain: R('src/panelmain.html'),
  chathead: R('src/chathead.html'),
  rightpanel: R('src/rightpanel.html'),
  taskview: R('src/taskview.html'),
  /* 第 81 轮：任务页 / 总结页 / UI设计页 共用顶栏（用户：task-top 那块是公共的） */
  tasktop: R('src/tasktop.html'),
  /* 第 77 轮修：任务页右栏「AI 协作」（第 68 轮稿 3347:52836）—— 之前只存在于产物 html 里，
     src 缺失导致重建时整栏丢失，现单独成片段、按 side 槽位插在 panel-main 之后 */
  aiside: R('src/aiside.html'),
  stageopen: R('src/stageopen.html'),
  homeA: R('src/homeA.html'),
  chat: R('src/chat.html'),
  homeB: R('src/homeB.html'),
  composer: R('src/composer.html'),
  closemain: R('src/closemain.html'),
  floats: R('src/floats.html'),
  tail: R('src/tail.html'),
  /* 第 76 轮：任务总结工序页 + 任务智能派发弹窗 */
  summaryview: R('src/summaryview.html'),
  dispatch: R('src/dispatch.html'),
  /* 第 80 轮：UI设计工序专属页（中栏空） */
  uiview: R('src/uiview.html'),
  /* 第 94 轮：设计系统预览抽屉（右侧 800）—— 只挂在 UI设计页 */
  dsdrawer: R('src/dsdrawer.html'),
  uigenview: R('src/uigen.html'),
  uidoneview: R('src/uidone.html'),
  /* 第 82 轮：代码生成与确认页（稿 3561:55208） */
  codegenview: R('src/codegenview.html'),
  /* 第 141 轮：一致性校验页（原「校验差异与记录」页签改名后独立成页） */
  checkview: R('src/checkview.html'),
  /* 第 147 轮：「完成工序」失败弹窗（稿 4270:13456） */
  donefail: R('src/donefail.html'),
};

/* 会话页 / 任务页沿用 is-chat 那套「单卡输入区」样式，但不需要 hero 等首页块 */
const stageChat = P.stageopen.replace('class="stage"', 'class="stage is-chat"');
const pmChat = P.panelmain.replace('class="panel-main"', 'class="panel-main is-chat"');

function wrap({ title, page, body, scripts = '' }) {
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${title}</title>
<link rel="stylesheet" href="assets/tokens.css" />
<link rel="stylesheet" href="assets/app.css" />
</head>
<body data-page="${page}">
<script>/* 第 136 轮：专注态跨页保留 —— 左栏切任务卡是整页跳转，首帧就把类补上，避免闪一下再收 */
(function(){try{if(/^(task|ui)$/.test(document.body.getAttribute('data-page'))&&localStorage.getItem('cecoder.focus')==='1')document.body.classList.add('is-focus');}catch(e){}})();
</script>
${body}
<script src="assets/app.js"></script>
${scripts}
</body>
</html>
`;
}

/* pm 之后、stage 之前还可以插一块（会话/任务的标题栏必须挂在 panel-main 上，
   不能塞进 stage —— 否则会和滚动内容叠在一起）。
   第 31 轮：side = 会话页右栏，必须挂在 panel 内、panel-main 之后（flex 挤压），
   所以关闭 panel-main 的 </div> 由这里显式给出，不再用 closemain 的两个连写。 */
const CLOSE_STAGE = '  </div><!-- /stage -->';
const CLOSE_PM = '  </div><!-- /panel-main -->';
const chrome = (pm, pre, stage, main, side, extra) =>
  [P.top, P.drawer, pm, pre, stage, main, P.composer,
   CLOSE_STAGE, CLOSE_PM, side || '', P.floats, extra || '', P.tail]
    .filter(Boolean).join('\n');

/* ---------- 1 首页：hero + 场景卡 + 工具栏 + 工序条 + 输入区 ----------
   第 79 轮两处首页独有（远端只改在产物 html 上，重建会丢）：顶栏「首页」带 aria-current、
   输入卡外圈彩色流光 .c-beam 挂在 c-card 与 c-foot 之间 */
const homeBody = chrome(P.panelmain, '', P.stageopen, [P.homeA, P.homeB].join('\n'))
  .replace('<a class="tb-home" href="index.html" aria-label="回到首页">',
           '<a class="tb-home" href="index.html" aria-label="回到首页" aria-current="page">')
  .replace('      <div class="c-foot">',
           '      <!-- 第 79 轮：卡外圈的彩色流光（装饰层，纯 CSS 动画，不吃事件） -->\n'
           + '      <span class="c-beam" aria-hidden="true"><span class="c-wave"></span><span class="c-wave c-wave--sharp"></span></span>\n\n'
           + '      <div class="c-foot">');
const home = wrap({
  title: 'Cecoder · 落地首页',
  page: 'home',
  body: homeBody,
  /* 第 117 轮：参考站原版 WebGL2 背景，只在首页引入 */
  scripts: '<script src="assets/flowfield.js"></script>',
});

/* ---------- 2 会话页：对话/轨迹 + 对话流 + 输入区 +（可收起的）右栏 ---------- */
const session = wrap({
  title: 'Cecoder · 会话',
  page: 'session',
  body: chrome(pmChat, P.chathead, stageChat, P.chat, P.rightpanel),
});

/* ---------- 3 任务执行页：第 34 轮整体换稿（工序进度模块 · 1140×206） ---------- */
const task = wrap({
  title: 'Cecoder · 任务执行',
  page: 'task',
  body: chrome(pmChat, P.tasktop + P.taskview, stageChat, '', P.aiside),
});

/* ---------- 3.5 UI设计工序页：顶栏 + 工序条 + 中栏空 + 右栏 AI 协作（第 82 轮：默认带出对话栏） ---------- */
/* 第 94 轮：设计系统预览抽屉也是 .panel 的绝对定位子层，跟 aiside 一起走 side 槽位 */
const ui = wrap({
  title: 'Cecoder · UI设计',
  page: 'ui',
  body: chrome(pmChat, P.tasktop + P.uiview, stageChat, '', P.aiside + P.dsdrawer, ''),
});

/* ---------- 3.6 UI生成中页：第 90 轮，由 UI设计页底栏「下一步，输入设计资产」跳入 ----------
   与 UI设计页同壳（同一 data-page=ui，共用 task-tabs / 工序条 / AI 栏），中栏换成生成中插图卡 */
const uigen = wrap({
  title: 'Cecoder · UI生成中',
  page: 'ui',
  body: chrome(pmChat, P.tasktop + P.uigenview, stageChat, '', P.aiside, ''),
});

/* ---------- 3.7 UI生成完成页：第 93 轮，生成中页停留 10s 自动跳入 ----------
   与 UI生成中页同壳（同一 data-page=ui，共用工序条 / 页签条 / AI 栏），
   页签改成 画板 / 页面关系 / 页面预览，中栏是 44 高的画板工具条 + 画布区 */
const uidone = wrap({
  title: 'Cecoder · UI生成完成',
  page: 'ui',
  body: chrome(pmChat, P.tasktop + P.uidoneview, stageChat, '', P.aiside + P.donefail, ''),
});

/* ---------- 3.8 一致性校验页：第 141 轮，与 UI设计页同壳（同 data-page=ui）----------
   中栏白底三态：空态（开始校验）→ 校验中 5s → 校验报告；页签「UI设计」可跳回 UI设计页 */
const consistency = wrap({
  title: 'Cecoder · 一致性校验',
  page: 'ui',
  /* 第 142 轮：三态都要 AI 协作右栏（与 UI设计页同壳）；报告内容列 1024 在窄中栏里按 100% 收 */
  body: chrome(pmChat, P.tasktop + P.checkview, stageChat, '', P.aiside, ''),
});

/* ---------- 4 任务总结工序页：工序条 6 步 + 内容 1024 列 + 派发弹窗 ---------- */
/* 第 81 轮：派发弹窗作为 side 槽位插在 panel-main 之后、floats 之前 ——
   弹窗蒙层是 .panel 的绝对定位子层（panel 有 overflow:hidden），
   之前放在 extra（floats 的游离 </div> 之后）会跑到 .cds-frame 下，蒙层溢出到顶栏外 */
const summary = wrap({
  title: 'Cecoder · 任务总结',
  page: 'summary',
  body: chrome(pmChat, P.tasktop + P.summaryview, stageChat, '', P.dispatch, ''),
});

/* ---------- 5 代码生成与确认页：第 5 道「代码开发」确认变更范围之后 ---------- */
/* 第 84 轮：补上右栏 AI 对话栏（与任务页/UI设计页同一片段） */
const codegen = wrap({
  title: 'Cecoder · 代码生成与确认',
  page: 'codegen',
  body: chrome(pmChat, P.tasktop + P.codegenview, stageChat, '', P.aiside, ''),
});

for (const [name, html] of [
  ['index.html', home],
  ['cecoder-session.html', session],
  ['cecoder-task.html', task],
  ['cecoder-ui.html', ui],
  ['cecoder-uigen.html', uigen],
  ['cecoder-uidone.html', uidone],
  ['cecoder-consistency.html', consistency],
  ['cecoder-summary.html', summary],
  ['cecoder-codegen.html', codegen],
]) {
  fs.writeFileSync(path.join(ROOT, name), html, 'utf8');
  console.log(name.padEnd(22), (Buffer.byteLength(html) / 1024).toFixed(1) + ' KB');
}
