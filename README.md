# 南洋老爸茶 · 当前开发版

双击 `index.html` 即可试玩。入口使用已生成的 `playtest-local.js`，运行时素材都在这个目录内。

## 继续修改

修改下表中的源文件。改完 JavaScript 后，用 Node.js 在这个目录运行 `node build-playtest.cjs`，再刷新试玩页。构建只使用 Node.js 内置模块，生成文件 `playtest-local.js` 可以随时重建。若浏览器仍显示上次效果，重新载入页面。

| 内容 | 编辑位置 |
| --- | --- |
| 棋盘、合成、订单提交、结算、存档 | `playtest.js` |
| 已配置的订单和新手订单 | `hainan-orders.js`、`first-order-tutorial.js` |
| 母棋逐级产出、详情面板、宝箱掉落 | `producer-output.js`、`chain-output-preview.js`、`chain-panel.js`；文字说明见《产出详情与红绿宝箱规则.md》 |
| 棋子素材、摆放和奖励图标 | `piece-art.js`、`hainan-art/placements.js`、`resource-art.js` |
| 剧情、任务卡、经验奖励 | `hainan-onboarding.js`、`story-task-art/layout.js`、`level-rewards.js` |
| 订单完成和领取动效 | `order-ready-effects.js`、`level-rewards.js`、`playtest.js` |

合成、选中和棋子点击另有对应的 `*-tuner.html` 调参页。用本地静态服务器打开这些页面，可加载它们的 JavaScript 模块。

## 当前版本要点

- 已就绪订单的所有合格棋子都显示浅黄色 `#FAF2AC`，包括多余的同款。每次完成订单按该订单的品类和数量扣除棋子。
- 剧情「平台合作」在奖励格和进度条上显示新版充气沙滩球。「开始」按钮金币按剧情 PSD 的 96 × 96 设计尺寸绘制。
- 金币、体力、经验领取时先散开，再沿弧线飞向各自的计数位置，落点有星光和亮圈。

## 美术和存档

`美术源稿/` 放当前已确认的界面、剧情框、棋子及其详情图源稿。游戏使用项目内导出的 WebP、PNG、字体和音频，PSD 可用于接着改图。浏览器进度保存在浏览器本地存储中，换目录打开时可能会从新进度开始。
