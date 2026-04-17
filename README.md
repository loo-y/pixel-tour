# Pixel Tour（像素游上海）MVP

一个纯 HTML / Tailwind / 原生 JavaScript 的互动旅游小游戏原型：

- 在上海地图上控制像素旅行家探索
- 靠近 POI 时自动触发发现动画
- 弹出旅游产品卡片
- 点击 CTA 进入本地详情页
- localStorage 自动保存探索进度
- 支持 Google Maps 2D roadmap（有 API Key 时）和离线像素地图回退

## 目录结构

```text
.
├── index.html
├── product.html
├── assets/images/
├── css/styles.css
├── data/shanghai-pois.json
├── js/
│   ├── animations.js
│   ├── main.js
│   ├── map.js
│   ├── player.js
│   ├── pois.js
│   ├── product.js
│   ├── ui.js
│   └── utils.js
└── docs/
```

## 本地运行

因为页面会通过 `fetch()` 读取 `data/shanghai-pois.json`，请使用本地静态服务器：

```bash
python3 -m http.server 4173
```

然后访问：

- `http://localhost:4173/index.html`
- `http://localhost:4173/product.html?id=oriental-pearl`

## Google Maps 配置（可选）

默认会使用离线像素地图模式。如果你想切换到真实的 Google Maps 2D 底图：

1. 申请 Google Maps JavaScript API Key
2. 在浏览器控制台执行：

```js
localStorage.setItem('pixel-tour-google-maps-key', 'YOUR_API_KEY');
location.reload();
```

或者直接在 `index.html` 的 `window.PIXEL_TOUR_CONFIG.googleMapsApiKey` 中写入。

## 已完成的 MVP 能力

- 像素旅行家渲染与移动（键盘 / 点击寻路 / 虚拟摇杆）
- 上海 POI 数据与发现判定
- GSAP 驱动 marker / 卡片 / toast 动画
- Motion 驱动轻量 UI 过渡
- 产品详情页
- localStorage 探索进度保存

## 后续建议

- 接入真实旅游产品 API
- 将 POI 标记切换为真实 Custom Overlay / AdvancedMarker 素材
- 增加音效、脚步粒子和路径导航
- 增加移动端底部拖拽关闭手势
