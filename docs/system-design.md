# System Design - Pixel-Tour（MVP）

## 1. 项目概述
**项目名称**：Pixel-Tour（像素游上海）  
**核心功能**：在上海 2D Google Maps 上控制像素小人探索，发现 POI 后弹出旅游产品卡片，点击跳转产品详情页。

**MVP 目标**：快速实现高品质游戏化体验，重点提升动画流畅度和趣味性。

---

## 2. 技术栈（MVP 更新版）

- **前端框架**：纯 HTML + Tailwind CSS（CDN 或 PostCSS）
- **地图**：Google Maps JavaScript API（roadmap / terrain 2D 平面模式）
- **动画库**（新增重点）：
  - **GSAP**（GreenSock Animation Platform）—— 核心动画库，用于复杂序列动画、粒子、缓动、时间线
  - **Motion**（@motion/one 或 lightweight Motion One）—— 轻量现代声明式动画，适合 UI 组件过渡
- **像素渲染**：HTML Canvas（叠加层）+ GSAP 驱动动画
- **状态管理**：原生 JS + 简单全局状态（或 Zustand 如果后续升级）
- **其他**：Google Maps Custom Overlays、localStorage

**推荐引入方式**：
- GSAP：通过 CDN（`gsap.min.js`）或 npm（如果用构建工具）
- Motion One：通过 CDN 或 `import { animate } from 'motion'`

---

## 3. 整体架构图（文本版）

```mermaid
graph TD
    A[Google Maps API 2D] --> B[Canvas Overlay]
    B --> C[Pixel Player + GSAP Animation]
    B --> D[POI Custom Markers]
    E[Tailwind UI Layer] --> F[HUD + Controls]
    E --> G[Product Card Modal]
    C --> H[Movement System (Keyboard/Touch)]
    D --> I[Proximity Detection]
    G --> J[GSAP + Motion Card Entrance Animation]
    K[POI Data JSON] --> D
```

---

## 4. 文件结构（更新后）

```
/pixel-tour/
├── index.html
├── assets/
│   ├── sprites/
│   │   ├── player-sprite.png
│   │   └── poi-markers/
│   └── images/
├── css/tailwind.css
├── js/
│   ├── main.js
│   ├── map.js
│   ├── player.js              # GSAP 驱动的像素小人动画
│   ├── pois.js
│   ├── ui.js                  # Tailwind + Motion/GSAP 弹窗动画
│   ├── animations.js          # 统一动画管理（推荐）
│   └── utils.js
├── data/shanghai-pois.json
└── README.md
```

---

## 5. 核心模块设计（重点更新动画部分）

### 5.1 动画策略（新增）
- **GSAP**：负责所有游戏性动画
  - 像素小人行走、idle 呼吸动画、发现时的跳跃庆祝动画
  - POI 发现时的粒子爆发、缩放、发光效果
  - 卡片弹出时的弹簧式入场 + 晃动反馈
- **Motion One**：负责现代 UI 过渡
  - 产品卡片 slide up / fade in / scale
  - Toast 提示、HUD 元素进出场
  - 按钮 hover / press 效果

### 5.2 像素小人移动系统（player.js）
- 使用 Canvas 绘制 32×32 精灵
- GSAP Timeline 管理 4 方向行走循环动画
- 支持键盘（WASD）、鼠标点击寻路、触屏虚拟摇杆
- 移动时平滑过渡 + 脚步粒子（可选）

### 5.3 POI 发现动画
- 当距离 < 触发半径时：
  - GSAP 驱动标记放大 + 辉光闪烁
  - 像素星星粒子爆发（Canvas + GSAP）
  - “发现新景点！”文字从底部弹出 + 弹跳动画
  - 产品卡片使用 GSAP + Motion 从底部/右侧弹性滑入

### 5.4 产品卡片 Modal（ui.js）
- 使用 Tailwind 构建卡片
- 进入动画（推荐组合）：
  ```js
  // GSAP 示例
  gsap.fromTo(card, 
    { y: 100, opacity: 0, scale: 0.8 }, 
    { y: 0, opacity: 1, scale: 1, duration: 0.6, ease: "back.out(1.2)" }
  );
  
  // Motion One 示例
  animate(card, { opacity: [0, 1], y: [80, 0] }, { duration: 0.4, easing: "ease-out" });
  ```

---

## 6. 关键实现细节

1. **Canvas 与地图同步**
   - 监听地图 `bounds_changed`、`zoom_changed`
   - 使用 GSAP ticker 或 requestAnimationFrame 同步更新 Canvas 位置

2. **动画性能优化**
   - GSAP 将使用 `will-change: transform` + `force3D`
   - Canvas 只负责主角和粒子，UI 层使用 DOM + GSAP/Motion

3. **统一动画管理（推荐）**
   - 新建 `animations.js`，集中管理所有 GSAP 时间线和 Motion 动画，便于后期维护和调参

4. **移动端体验**
   - 虚拟摇杆使用 GSAP 驱动平滑跟随
   - 卡片改为 Bottom Sheet，使用 Motion 做弹性拖拽关闭

---

## 7. 开发优先级（MVP）

**Phase 1**（基础可玩）
- Google Maps 初始化 + Canvas 叠加
- 像素小人 + 键盘移动（基础版）

**Phase 2**（动画增强）
- GSAP 集成 + 行走/idle 动画
- POI 发现逻辑 + 基础发现动画

**Phase 3**（核心转化）
- 产品卡片弹出（GSAP + Motion 动画）
- 点击跳转详情页

**Phase 4**（抛光）
- Tailwind UI + 更多粒子/反馈动画
- 移动端虚拟摇杆 + 触屏优化
- localStorage 保存探索进度

---

## 8. 引入动画库代码示例（index.html）

```html
<!-- GSAP -->
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>

<!-- Motion One (轻量) -->
<script src="https://cdn.jsdelivr.net/npm/motion@latest/dist/motion.min.js"></script>
```