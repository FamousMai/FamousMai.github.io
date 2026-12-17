# Famousmai · MAI ARCADE

从[个人主页](https://famousmai.github.io/)进入[游戏大厅](https://famousmai.github.io/game/)，也可以直接打开每款游戏的链接。

大厅共 29 款游戏。[轻挑战](https://famousmai.github.io/game/#mini)包含 20 款游戏，每款 6 关。[经典街机](https://famousmai.github.io/game/#arcade)共 9 款，包含地下城动作游戏[烬月之刃](game/cinder-moon/index.html)。随机按钮只从当前分类中抽取游戏。

《烬月之刃》会在当前浏览器中为每个职业自动保存一局冒险。暂停后可选「保存并返回标题」，下次点「继续冒险」回到原来的房间和波次。训练场不会覆盖存档。存档不跨设备同步，清除本站数据会将其删除。

轻挑战支持键盘和触屏。通关记录和音效偏好保存在当前浏览器中，禁用本地存储时仍可在当前游戏页面内闯关。详见[玩法与难度设计](_tools/mini/设计说明.md)和[维护与测试](_tools/mini/README.md)。

本站由 GitHub Pages 托管，无需构建。请从仓库根目录启动静态服务器，例如 `python3 -m http.server 8000`，然后访问 <http://localhost:8000/game/>。

- 首页和大厅页脚可以修改[隐私设置](https://famousmai.github.io/privacy.html)。拒绝统计和广告仍可玩全部游戏。
- `services.js` 仅在正式域名上根据用户选择分别加载 GA4 和 AdSense。统计覆盖首页、大厅和游戏页，页面地址不包含查询参数和片段。
- 仅大厅底部配置了手动广告单元。各页的 AdSense 元标记用于验证站点，根目录的 `ads.txt` 声明授权销售商。
