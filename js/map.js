import { clamp, DEFAULT_PLAYER_POSITION, WORLD_BOUNDS, loadImage } from './utils.js';

const BACKGROUND_SRC = './kenney_rpg-urban-pack/Sample.png';

export class MapController {
  constructor(scene) {
    this.scene = scene;
    this.width = scene.clientWidth || 1280;
    this.height = scene.clientHeight || 720;
    this.zoom = 2;
    this.camera = { ...DEFAULT_PLAYER_POSITION };
    this.background = null;
    this.mode = 'kenney';
  }

  async init(startPosition) {
    this.resize();
    this.background = await loadImage(BACKGROUND_SRC);
    this.zoom = this.computeInitialZoom();
    this.syncCenter(startPosition ?? DEFAULT_PLAYER_POSITION);
    window.addEventListener('resize', () => this.resize());

    return {
      mode: 'kenney',
      reason: '已切换为 Kenney RPG Urban Pack 城市地图风格，当前分支使用素材包场景重制，并支持无限平铺巡游。',
    };
  }

  resize() {
    const rect = this.scene.getBoundingClientRect();
    this.width = rect.width || this.width;
    this.height = rect.height || this.height;
    this.zoom = clamp(this.zoom || this.computeInitialZoom(), 1.25, 2.6);
  }

  computeInitialZoom() {
    const fit = Math.max(this.width / WORLD_BOUNDS.width, this.height / WORLD_BOUNDS.height);
    return clamp(fit * 1.55, 1.35, 2.3);
  }

  adjustZoom(delta) {
    this.zoom = clamp(this.zoom + delta, 1.2, 2.8);
  }

  syncCenter(position) {
    this.camera = {
      x: position.x,
      y: position.y,
    };
  }

  project(position) {
    const x = (position.x - this.camera.x) * this.zoom + this.width / 2;
    const y = (position.y - this.camera.y) * this.zoom + this.height / 2;
    return {
      x,
      y,
      visible: x >= -140 && x <= this.width + 140 && y >= -140 && y <= this.height + 140,
    };
  }

  screenToWorld(point) {
    return {
      x: (point.x - this.width / 2) / this.zoom + this.camera.x,
      y: (point.y - this.height / 2) / this.zoom + this.camera.y,
    };
  }

  drawBackground(ctx, timeSeconds, progressRatio) {
    ctx.clearRect(0, 0, this.width, this.height);

    const bg = ctx.createLinearGradient(0, 0, this.width, this.height);
    bg.addColorStop(0, '#3b9dd9');
    bg.addColorStop(0.55, '#6bb3e1');
    bg.addColorStop(1, '#8bc6ea');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, this.width, this.height);

    if (this.background) {
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      const tileWidth = WORLD_BOUNDS.width * this.zoom;
      const tileHeight = WORLD_BOUNDS.height * this.zoom;
      const rangeX = Math.ceil(this.width / tileWidth / 2) + 2;
      const rangeY = Math.ceil(this.height / tileHeight / 2) + 2;
      const centerTileX = Math.floor(this.camera.x / WORLD_BOUNDS.width);
      const centerTileY = Math.floor(this.camera.y / WORLD_BOUNDS.height);

      for (let tileY = centerTileY - rangeY; tileY <= centerTileY + rangeY; tileY += 1) {
        for (let tileX = centerTileX - rangeX; tileX <= centerTileX + rangeX; tileX += 1) {
          const topLeft = this.project({
            x: tileX * WORLD_BOUNDS.width,
            y: tileY * WORLD_BOUNDS.height,
          });
          ctx.drawImage(this.background, topLeft.x, topLeft.y, tileWidth, tileHeight);
        }
      }
      ctx.restore();
    }

    this.drawAtmosphere(ctx, timeSeconds);
    this.drawFrame(ctx, progressRatio);
  }

  drawAtmosphere(ctx, timeSeconds) {
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
    const drift = (timeSeconds * 12) % (this.width + 160);
    ctx.fillRect(this.width - drift - 120, 38, 110, 10);
    ctx.fillRect(this.width - drift - 72, 46, 64, 8);
    ctx.fillRect(60 + drift * 0.35, 72, 84, 8);
    ctx.fillRect(92 + drift * 0.35, 80, 46, 8);
    ctx.restore();
  }

  drawFrame(ctx, progressRatio) {
    ctx.save();
    ctx.fillStyle = 'rgba(28, 45, 74, 0.54)';
    ctx.fillRect(0, 0, this.width, 20);
    ctx.fillRect(0, this.height - 20, this.width, 20);
    ctx.fillRect(0, 0, 20, this.height);
    ctx.fillRect(this.width - 20, 0, 20, this.height);

    ctx.strokeStyle = '#d9d3ff';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, this.width - 20, this.height - 20);

    ctx.fillStyle = 'rgba(68, 47, 87, 0.84)';
    ctx.fillRect(28, this.height - 34, 180, 10);
    ctx.fillStyle = '#f3a34d';
    ctx.fillRect(28, this.height - 34, 180 * progressRatio, 10);
    ctx.restore();
  }
}
