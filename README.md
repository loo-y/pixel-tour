# Pixel Tour · Kenney Urban Edition

这个分支基于 `kenney_rpg-urban-pack` 做了一套独立风格版：

- 主地图改为 Kenney RPG Urban Pack 样张风格城市
- 由多个街区拼接成更大的城区地图
- 主角改为素材包自带像素人物
- 路线卡片图片来自样张裁切
- HUD、弹窗、详情页统一为更接近素材包展示的亮色像素 UI

## 分支定位

这是一个**单独分支版本**，用于验证：

1. 当地图视觉完全切换到通用 2D RPG 城市素材时，产品体验是否依然成立
2. 是否可以把素材包中的样张直接转化为可探索地图
3. 素材包风格是否更适合后续扩展成真正的 2D 小游戏城市

## 当前能力

- 点击 / 键盘 / 摇杆控制角色移动
- 相机跟随角色移动
- 更大的多街区探索范围
- 距离触发路线解锁
- 城市路线卡片弹窗
- 路线详情页
- localStorage 自动保存已解锁进度

## 资源来源

- `kenney_rpg-urban-pack/`：Kenney RPG Urban Pack（CC0）
- `assets/images/kenney/`：从 `Sample.png` 裁切得到的路线图

## 本地运行

```bash
python3 -m http.server 4173
```

然后访问：

- `http://localhost:4173/index.html`
- `http://localhost:4173/product.html?id=civic-square`

## 说明

如果后续继续做这条支线，建议下一步：

- 把样张背景替换为真正由 tile 拼出来的可编辑城市地图
- 加入碰撞、行走层和可通行区域
- 用素材包里的车辆、树木、店铺做更多任务点
- 增加 NPC 对话与任务系统
