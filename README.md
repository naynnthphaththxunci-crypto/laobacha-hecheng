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

## 剧情跳转

主场景或棋盘右上角点「调」（也可以按 T），选第几天，再点剧情标题。第 1 天对应 01～07，第 2 天对应 08～14。日历和进度条都按剧情段落计算，和登录日期无关。

跳转会回到该段扣费前的棋盘。点剧情本照常开始。黄色「调」代表正在临时试玩，再点「调 → 返回正常进度」可回到原来的现场。重选段落会重新载入该段的起点。刷新页面会退出试玩，读取原本的浏览器存档。

每个起点来自同一条自动试玩路线。模拟器用游戏的产出、合成、开格、交单和领奖逻辑推进，跳过等待和对话动画。不同玩家的棋盘布局、金币余量和手头订单可以不同。

### 更新试玩起点

补充剧情时同步更新 `hainan-onboarding.js` 的剧情步数和 `story-days.js` 的标题。每 7 段分为一天。「调」只列出已录制的剧情。变更玩法、订单或剧情数值后，依次运行以下命令。若后续剧情需要新的棋子线或教程操作，在录制脚本里补充对应操作。

```sh
node build-playtest.cjs
node tools/record-story-checkpoints.cjs
node build-playtest.cjs
node tools/test-story-jumps.cjs
```

## 当前版本要点

- 已就绪订单的所有合格棋子都显示浅黄色 `#FAF2AC`，包括多余的同款。每次完成订单按该订单的品类和数量扣除棋子。
- 剧情「侬侬帮忙」的任务奖励格显示充气沙滩球。章节进度条按 PSD 显示白瓷小碟和红宝箱标记。「开始」按钮金币按剧情 PSD 的 96 × 96 设计尺寸绘制。
- 金币、体力、经验领取时先散开，再沿弧线飞向各自的计数位置，落点有星光和亮圈。

## 美术和存档

`美术源稿/` 放当前已确认的界面、剧情框、棋子及其详情图源稿。游戏使用项目内导出的 WebP、PNG、字体和音频，PSD 可用于接着改图。浏览器进度保存在浏览器本地存储中，换目录打开时可能会从新进度开始。
