# Bright Sky 官网 · 文档 · 附魔大全

> Bright Sky 我的世界服务器的官方网站与玩家文档，附带 Aiyatsbus 与 NereusOpus 的**附魔查询页**。

站点地址：**https://leafpaper47.github.io/BrightSky/**

<img src="web/logo.png" width="110" alt="BrightSky">

## 站点内容

| 页面 | 地址 | 说明 |
| --- | --- | --- |
| 官网首页 | `/` | 服务器地址、版本、子服介绍、特色玩法、霞珀经济、新手三步、常见问题 |
| 新手指南 | `/guide.html` | 进服准备、第一天做什么、领地、赚取霞珀、死亡与保险 |
| 系统详解 | `/systems.html` | 经济、技能、任务、信仰、钓鱼、快递箱、保险、超市、地牢、哨点、遗迹等规则与数值 |
| 指令速查 | `/commands.html` | 玩家常用指令，按场景分类 |
| 附魔大全 | `/enchants/` | 253 项附魔与技能，支持搜索与按装备反查 |

游戏内主菜单的「维基」按钮指向本站。首页和文档页是纯静态 HTML/CSS，没有构建步骤，也不依赖任何外部字体、图标库或图片服务。官网采用 Apple HIG 约束版视觉：桌面主容器 1120px、首页 4 个区块、非对称双栏首屏、4px 基准间距、仅白色 / 浅灰背景、单一品牌蓝与语义预警橙，所有图形均为内联 SVG / CSS 绘制。首页地址复制、四个世界标签切换和 FAQ 折叠面板使用从 Lucian UX/UI Prompt（MIT License）移植的组件（#008 / #039 / #044）；界面图标使用 Lucide（ISC License，`web/assets/LICENSE-lucide.txt`）的内联 SVG。

## 目录

```
.
├── extract.py                # 两个插件 jar 的 YAML → data/enchants.json
├── build_app.py              # data/enchants.json → web/enchants/data.json
├── raw/                      # 从 jar 解出的原始配置
├── data/                     # 中间产物
├── .github/
│   ├── workflows/deploy.yml  # 推送到 main 后发布 web/
│   └── scripts/check_links.py# 发布前检查页面里的本地链接、资源与锚点
└── web/                      # 站点本体（纯静态）
    ├── index.html            # 官网首页
    ├── guide.html            # 新手指南
    ├── systems.html          # 系统详解
    ├── commands.html         # 指令速查
    ├── 404.html
    ├── assets/site.css       # 官网与文档页的公共样式
    ├── assets/site.js        # 菜单与复制地址
    ├── logo.png  favicon-32.png  apple-touch-icon.png
    └── enchants/             # 附魔大全
        ├── index.html
        ├── app.js            # 搜索 / 筛选 / 详情，原生 JS
        ├── style.css
        └── data.json
```

站点发布在 GitHub Pages 的子路径 `/BrightSky/` 下，所以**页面之间一律使用相对链接**，不要写根路径（`404.html` 例外，它可能在任意深度的路径下展示）。

## 修改内容

官网与文档页的文案直接写在对应的 HTML 文件里。数值类内容（价格、概率、掉落）以服务器实际配置为准，调整玩法后记得同步更新 `systems.html`。样式里的配色变量集中在 `web/assets/site.css` 顶部的 `:root`。

## 发布

推送到 `main` 即触发 `.github/workflows/deploy.yml`（纯静态发布，无 Node 构建）。发布前会运行 `check_links.py`，存在失效的本地链接、资源引用或锚点时部署会失败。

本地预览（附魔大全通过 `fetch` 读取数据，需要 HTTP 服务，不能直接双击 HTML）：

```bash
cd web && python -m http.server 8080
# 打开 http://127.0.0.1:8080/
```

## 更新附魔数据

```bash
python extract.py      # 需要 PyYAML
python build_app.py
git add -A && git commit -m "data: 同步插件配置" && git push
```

## 附魔大全

打开就能搜，按物品反查，点开看完整数值。玩家实际只想问两件事：

1. 「**这件附魔是干嘛的？**」→ 顶部搜索框，输入名字或效果关键词即可（支持中文名 / 英文 ID / 参数名，如 `掉落`、`cooldown`）。
2. 「**我这把剑/这张弓能附什么？**」→ 点「穿在」里的物品标签，立刻只剩该物品可用的附魔。

### 功能

- **即时搜索**：多关键词 AND，例如 `剑 爆炸` 同时命中「可附在剑上」且说明里有「爆炸」的附魔。
- **物品反查**：剑 77、弓 57、斧 52、靴子 47、头盔 38、弩 38、三叉戟 34……
- **品质筛选**：普通 / 罕见 / 精良 / 史诗 / 传奇 / 稀世 / 诅咒，带各自颜色。
- **详情面板**：效果原文、可附物品、数值参数（英文键 + 中文名）、互斥附魔与分组、需要先有的附魔、触发时机、内部 ID（一键复制）。
- **互斥/前置会显示成中文附魔名，而且能点**：点「力量」直接跳到那件附魔，不用回列表里翻。
- **可分享链接**：搜索词与筛选条件都写进 URL，例如 `?q=爆炸&t=剑` 或 `?id=tremor` 直接打开某件附魔。
- **手机优先**：卡片自适应列数，详情在手机上是从底部弹出的面板，支持深/浅色跟随系统。
- 快捷键：`/` 聚焦搜索，`Esc` 关闭详情。

### 收录

| 分类 | 数量 | 来源 |
| --- | --- | --- |
| 原版附魔 | 45 | Aiyatsbus `enchants/Packet-Vanilla/` |
| 自定义附魔 | 15 | Aiyatsbus `enchants/Packet-Default/` |
| 技能（主动） | 12 | NereusOpus `enchantments/skill/` |
| 被动附魔 | 172 | NereusOpus `enchantments/simple/` |
| 诅咒 | 9 | NereusOpus `enchantments/curse/` |
| **合计** | **253** | |

### 数据说明

- 全部来自两个插件的**默认配置**，数值原样保留（`4+level*2` 表示按等级线性成长）。
- 原版附魔的效果由客户端/服务端原版逻辑实现，插件只接管名称、品质、适用物品与冲突。
- NereusOpus 的 `unknown` 档实际中文是「稀世」（不是「未知品质」），已与 Aiyatsbus 的 `splendid` 合并为同一档。
- 「皮肤（artifact）」档在两个插件里都标记为不可获得，一般不出现在正常流程中。
- 站点允许覆盖显示名（只影响本站，不改插件本体）：目前把 NereusOpus 的 `puncture` 显示为「碎甲」，因为原版 Aiyatsbus 的 `breach` 已经叫「破甲」。改动位置见 `build_app.py` 的 `NAME_OVERRIDE`。

## 致谢

附魔数据：Aiyatsbus、NereusOpus 作者；图标素材来自白熊「涅柔斯之作」。本站为玩家自建的粉丝站点，与 Mojang、Microsoft 无关联。
