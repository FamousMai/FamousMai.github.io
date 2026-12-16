# 轻挑战维护与测试

在仓库根目录执行以下命令。线上直接使用静态文件，运行游戏无需安装依赖。维护脚本建议使用 Node.js 22.12 或更高版本。

- `game/mini/catalog.js` 管理名称、顺序、配色和第二关提示。
- `game/mini/stage.js`、`stage.css` 负责通关、暂停、输入、音效和本地记录。`art.js`、`grid.js` 提供绘制和棋盘工具。
- 每款游戏的 `game/<id>/play.js` 定义规则、关卡、场景和封面绘制。关卡内部编号从 0 开始。
- `game/mini/lobby.js`、`lobby.css` 管理大厅分类和进度。大厅中的两组轻挑战卡片由 `pages.mjs` 写入注释标记之间。

## 检查可玩性

```sh
node _tools/mini/check.mjs
node _tools/mini/check.mjs lotus-hop ice-mail
```

`check.mjs` 不需要第三方依赖。它使用 `replays.mjs` 的操作序列检查所有关卡，验证不操作时不会直接过关，并对订单、闪光和航线重复检查不同随机种子。改动难度后请同步维护回放。

## 浏览器回放

开发环境需有 Chrome 和可由 Node.js 加载的 `playwright` 包。先在一个终端启动 `python3 -m http.server 8000 --bind 127.0.0.1`，在另一个终端运行以下命令。

```sh
node _tools/mini/browser.mjs
MINI_TOUCH=1 node _tools/mini/browser.mjs
```

两次分别检查键鼠与模拟触屏，覆盖大厅入口、暂停、逐关通关和进度恢复。为便于复现，回放固定随机数与游戏时钟，不修改关卡和成绩。可通过 `MINI_URL` 指定本地服务器地址，通过 `MINI_SCREENSHOTS` 指定截图目录，或在命令末尾加游戏 ID 单独测试。

## 更新静态入口和封面

需要可由 Node.js 加载的 `@napi-rs/canvas` 包。脚本会更新全部 20 个游戏入口和大厅卡片，附加游戏 ID 时只重绘对应封面。

```sh
node _tools/mini/pages.mjs --pages
node _tools/mini/pages.mjs lotus-hop
node _tools/mini/pages.mjs
```
