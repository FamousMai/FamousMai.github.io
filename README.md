# Famousmai · MAI ARCADE

打开[游戏大厅](https://wishaigame.com/game/)即可选游戏，也可以从[个人主页](https://wishaigame.com/index.html)进入。

大厅共 30 款游戏。[轻挑战](https://wishaigame.com/game/#mini)包含 20 款游戏，每款 6 关。[经典街机](https://wishaigame.com/game/#arcade)共 10 款，包含[倒酒江湖](https://wishaigame.com/game/pour/)和地下城动作游戏[烬月之刃](game/cinder-moon/index.html)。随机按钮只从当前分类中抽取游戏。

《倒酒江湖》每杯都会随机指定一个目标刻度。按住按钮或空格键倒酒，按得越久酒流越快。按住按钮左右滑动或按住 Shift 可以减速。松手收壶后，越接近目标，酒桌称号越高。最佳误差和音效偏好保存在当前浏览器。

《烬月之刃》会在当前浏览器中为每个职业自动保存一局冒险。暂停后可选「保存并返回标题」，下次点「继续冒险」回到原来的房间和波次。训练场不会覆盖存档。存档不跨设备同步，清除本站数据会将其删除。

轻挑战支持键盘和触屏。通关记录和音效偏好保存在当前浏览器中，禁用本地存储时仍可在当前游戏页面内闯关。详见[玩法与难度设计](_tools/mini/设计说明.md)和[维护与测试](_tools/mini/README.md)。

本站是静态网站，无需构建。服务器每分钟检查一次 `develop` 分支，发现新提交后自动校验并发布到 <https://wishaigame.com/>。本地预览时，请从仓库根目录启动静态服务器，例如 `python3 -m http.server 8000`，然后访问 <http://localhost:8000/game/>。

- 可在游戏大厅或个人主页底部修改「隐私设置」。拒绝统计和广告仍可玩全部游戏。详见[隐私说明](https://wishaigame.com/privacy.html)。
- `services.js` 仅在正式域名上根据用户选择分别加载 GA4 和 AdSense。统计覆盖首页、大厅和游戏页，页面地址不包含查询参数和片段。
- 仅大厅底部配置了手动广告单元。各页的 AdSense 元标记用于验证站点，根目录的 `ads.txt` 声明授权销售商。
