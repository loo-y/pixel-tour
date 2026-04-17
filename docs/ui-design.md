# UI-design.md（2D 平面地图 · 上海版）

## 设计目标与整体风格
**核心概念**：为旅游网站打造「像素探索小游戏」，底层使用 Google Maps **2D 平面地图模式**（roadmap / terrain），叠加复古像素艺术（8-bit RPG 风格）元素。营造「我在上海地图上冒险」的趣味感。

**风格定位**：像素风 + 现代旅游 UI 混合。地图保持干净的 2D 平面矢量风格，主角、POI 标记、动画采用可爱像素风，产品卡片采用现代干净的旅游卡片风格，确保游戏感强且转化高效。

**设计原则**：
- 严格使用 Google Maps 2D 平面视图（无 3D、无倾斜、无卫星影像）。
- 像素主角：8-bit Q 版小人，支持 4 方向行走。
- 发现机制：未发现 POI 显示暗淡像素问号，发现后高亮 + 粒子特效。
- 转化导向：产品卡片突出「立即预订」。
- 响应式：优先桌面宽屏，同时适配移动端。
- **配色方案**：
  - 主色：活力橙 `#FF6B00`
  - 辅助蓝：`#00BFFF`
  - 像素辉光：`#FFD700`
  - 卡片背景：`rgba(255,255,255,0.95)` 或深色模式 `rgba(15,23,42,0.95)`
- **字体**：像素部分用 `Press Start 2P` 或类似像素字体，卡片部分用现代无衬线字体（Inter / 思源黑体）。

---

## 1. 主游戏界面（Main Screen）—— 核心视觉稿提示词

**AI 生成提示词（直接复制使用）**：
```
A clean, high-detail UI/UX mockup of a tourism mini-game exploration screen, 4K resolution, vibrant and fun. Background is a realistic Google Maps 2D roadmap/terrain flat view of Shanghai city, showing clear roads, building blocks, Huangpu River, parks in top-down 2D style. No 3D, no satellite, no tilt.

Overlaid on the map is a cute 8-bit pixel art traveler character (32x32px style, red hat, blue backpack, camera, smiling), standing on a street. Scattered across the map are 8-12 POI markers: some are glowing pixel question marks (undiscovered, with subtle sparkle), others are bright discovered pixel landmark icons (Oriental Pearl Tower, Shanghai Tower, The Bund, Yu Garden, Tianzifang) with golden neon border and small floating "发现!" badge.

Top HUD: semi-transparent dark glass bar with pixel font title "探索·上海" in orange, progress "已发现 5/15 个景点", small pixel avatar, and "退出" button. 
Bottom control bar: semi-transparent panel with WASD / arrow icons for movement, zoom in/out buttons, and "返回官网" button.

Center-right appears a modern floating product card: 400x520px, rounded corners, high-res photo of Shanghai attraction on top (60% height), title "东方明珠塔夜景观光套票", short description, bold orange price ¥328, 4.9★ rating, and prominent orange gradient button "立即查看详情". Card has subtle golden pixel border glow.

Overall style: retro 8-bit pixel adventure meets modern travel booking, clean 2D top-down map of Shanghai, high contrast, fun and conversion-focused, professional web UI mockup, crisp edges.
```

**移动端版本提示词**（额外生成）：
在上面提示词最后追加：`, mobile portrait mode, full-screen 2D map of Shanghai, larger touch-friendly bottom floating controls, product card as bottom sheet modal sliding up`

---

## 2. 像素主角设计（Player Character Sprite）

**AI 生成提示词**（无需修改）：
```
8-bit pixel art sprite sheet, 32x32 pixels per frame, transparent background. Cute chibi tourist boy with red hat, blue backpack, camera. 4 directions (up, down, left, right), 4-frame walking animation each direction, 2-frame idle breathing animation. Classic RPG style like Zelda/Pokemon, bright colors, black outline, neon glow. Include one "discovery celebration" pose with arms raised and small confetti pixels. Crisp pixel art, no anti-aliasing.
```

---

## 3. POI 标记点设计（Map Markers）

**AI 生成提示词**：
```
Clean 2D pixel art map markers designed for Google Maps roadmap overlay, 28x28px and 36x36px versions, transparent background.
- Undiscovered: glowing pixel question mark (?) with purple base and gentle pulse + golden sparkles.
- Discovered: vibrant Shanghai landmark icons (Oriental Pearl Tower, Shanghai Tower, The Bund skyline, Yu Garden, Tianzifang lane, Nanjing Road, boat on Huangpu River), each with bright orange neon border, small "NEW" pixel tag.
- Hover: slight scale up + stronger white glow.
Perfect for custom Google Maps markers, 8-bit style, highly visible on 2D map.
```

---

## 4. 产品卡片弹窗（Product Card）

**AI 生成提示词**：
```
Modern tourism product card UI design, 400x520px, floating over a 2D Shanghai map background. Clean white background with subtle golden pixel neon border. Top 60% high-quality photo of Shanghai attraction (e.g. Oriental Pearl Tower at night or The Bund). Below: bold Chinese title "东方明珠塔夜景观光套票", concise description, current price ¥328 in large orange, original price strikethrough, 4.9★ rating, tags. Large orange gradient button at bottom "立即查看详情 →". Add small pixel badge "探索游戏发现" at top right. Premium, trustworthy, high-conversion travel booking card style, rounded corners, soft shadow.
```

**建议卡片示例标题**（可替换使用）：
- 东方明珠塔夜景观光套票
- 上海塔观光厅门票
- 外滩游船夜游体验
- 豫园+城隍庙经典一日游
- 田子坊文艺街区美食套餐
- 南京路步行街购物+表演票

---

## 5. 动画与交互状态

- **发现效果**：POI 标记突然亮起 → 像素星星粒子爆发 → "发现新景点！" 像素文字弹出（例如「发现东方明珠！」）→ 产品卡片从底部/右侧滑入。
- **引导提示**：首次进入时，中央半透明像素对话框 + 手指图标，文字「点击或拖动地图探索上海周边景点」。

---

## 6. 其他 UI 组件

- **顶部进度**：像素风格进度条 + 已发现数量（5/15），已发现的 POI 显示小彩色上海地标图标。
- **移动端控制**：底部虚拟摇杆 + 放大缩小按钮。
- **右下角小地图**（可选）：小型 2D 缩略图 + 像素箭头显示主角位置。
- **退出按钮**：右上角像素风格「退出探索」。