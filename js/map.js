import {
  clamp,
  DEFAULT_PLAYER_POSITION,
  DISTRICT_GAP,
  DISTRICT_GRID,
  DISTRICT_SIZE,
  WORLD_BOUNDS,
  WORLD_MARGIN,
  loadImage,
} from './utils.js';

const DISTRICT_IMAGE_NAMES = [
  'civic-square',
  'market-corner',
  'neon-lane',
  'corner-stop',
  'crosswalk-run',
  'garage-block',
  'metro-facade',
  'arcade-roof',
  'market-corner',
  'civic-square',
  'neon-lane',
  'corner-stop',
];

function createDistrictLayout() {
  const layout = [];
  let imageIndex = 0;
  for (let row = 0; row < DISTRICT_GRID.rows; row += 1) {
    for (let col = 0; col < DISTRICT_GRID.columns; col += 1) {
      layout.push({
        id: `district-${row}-${col}`,
        x: WORLD_MARGIN.x + col * (DISTRICT_SIZE.width + DISTRICT_GAP),
        y: WORLD_MARGIN.y + row * (DISTRICT_SIZE.height + DISTRICT_GAP),
        imageName: DISTRICT_IMAGE_NAMES[imageIndex % DISTRICT_IMAGE_NAMES.length],
      });
      imageIndex += 1;
    }
  }
  return layout;
}

export class MapController {
  constructor(scene) {
    this.scene = scene;
    this.width = scene.clientWidth || 1280;
    this.height = scene.clientHeight || 720;
    this.zoom = 1.4;
    this.camera = { ...DEFAULT_PLAYER_POSITION };
    this.mode = 'kenney';
    this.districtLayout = createDistrictLayout();
    this.districtImages = new Map();
  }

  async init(startPosition) {
    this.resize();
    const uniqueNames = [...new Set(this.districtLayout.map((district) => district.imageName))];
    await Promise.all(uniqueNames.map(async (name) => {
      this.districtImages.set(name, await loadImage(`./assets/images/kenney/${name}.png`));
    }));
    this.zoom = this.computeInitialZoom();
    this.syncCenter(startPosition ?? DEFAULT_PLAYER_POSITION);
    window.addEventListener('resize', () => this.resize());

    return {
      mode: 'kenney',
      reason: '已切换为 Kenney RPG Urban Pack 大地图版本：多街区拼接、道路分隔、更大的可探索范围。',
    };
  }

  resize() {
    const rect = this.scene.getBoundingClientRect();
    this.width = rect.width || this.width;
    this.height = rect.height || this.height;
    this.zoom = clamp(this.zoom || this.computeInitialZoom(), 0.95, 2.2);
  }

  computeInitialZoom() {
    if (this.width < 700) {
      return clamp(Math.min(this.width / 720, this.height / 620), 1.02, 1.22);
    }
    return clamp(Math.min(this.width / 980, this.height / 700), 1.18, 1.42);
  }

  adjustZoom(delta) {
    this.zoom = clamp(this.zoom + delta, 0.92, 2.2);
    this.syncCenter(this.camera);
  }

  syncCenter(position) {
    const halfWorldWidth = this.width / (2 * this.zoom);
    const halfWorldHeight = this.height / (2 * this.zoom);
    this.camera = {
      x: clamp(position.x, halfWorldWidth, WORLD_BOUNDS.width - halfWorldWidth),
      y: clamp(position.y, halfWorldHeight, WORLD_BOUNDS.height - halfWorldHeight),
    };
  }

  project(position) {
    const x = (position.x - this.camera.x) * this.zoom + this.width / 2;
    const y = (position.y - this.camera.y) * this.zoom + this.height / 2;
    return {
      x,
      y,
      visible: x >= -180 && x <= this.width + 180 && y >= -180 && y <= this.height + 180,
    };
  }

  screenToWorld(point) {
    return {
      x: clamp((point.x - this.width / 2) / this.zoom + this.camera.x, 0, WORLD_BOUNDS.width),
      y: clamp((point.y - this.height / 2) / this.zoom + this.camera.y, 0, WORLD_BOUNDS.height),
    };
  }

  drawBackground(ctx, timeSeconds, progressRatio) {
    ctx.clearRect(0, 0, this.width, this.height);

    const sky = ctx.createLinearGradient(0, 0, this.width, this.height);
    sky.addColorStop(0, '#52a6dd');
    sky.addColorStop(0.4, '#7ebfe7');
    sky.addColorStop(1, '#b9dff3');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, this.width, this.height);

    this.drawRoadBed(ctx);
    this.drawDistricts(ctx);
    this.drawRoadDetails(ctx, timeSeconds);
    this.drawFrame(ctx, progressRatio);
  }

  drawRoadBed(ctx) {
    const topLeft = this.project({ x: 0, y: 0 });
    const bottomRight = this.project({ x: WORLD_BOUNDS.width, y: WORLD_BOUNDS.height });
    ctx.save();
    ctx.fillStyle = '#7b789b';
    ctx.fillRect(topLeft.x, topLeft.y, bottomRight.x - topLeft.x, bottomRight.y - topLeft.y);

    ctx.strokeStyle = '#d7d2ee';
    ctx.lineWidth = 10 * this.zoom;
    for (let row = 0; row <= DISTRICT_GRID.rows; row += 1) {
      const y = WORLD_MARGIN.y - DISTRICT_GAP / 2 + row * (DISTRICT_SIZE.height + DISTRICT_GAP);
      const p1 = this.project({ x: WORLD_MARGIN.x - DISTRICT_GAP / 2, y });
      const p2 = this.project({ x: WORLD_BOUNDS.width - WORLD_MARGIN.x + DISTRICT_GAP / 2, y });
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }

    for (let col = 0; col <= DISTRICT_GRID.columns; col += 1) {
      const x = WORLD_MARGIN.x - DISTRICT_GAP / 2 + col * (DISTRICT_SIZE.width + DISTRICT_GAP);
      const p1 = this.project({ x, y: WORLD_MARGIN.y - DISTRICT_GAP / 2 });
      const p2 = this.project({ x, y: WORLD_BOUNDS.height - WORLD_MARGIN.y + DISTRICT_GAP / 2 });
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawDistricts(ctx) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    for (const district of this.districtLayout) {
      const image = this.districtImages.get(district.imageName);
      if (!image) continue;
      const topLeft = this.project({ x: district.x, y: district.y });
      const width = DISTRICT_SIZE.width * this.zoom;
      const height = DISTRICT_SIZE.height * this.zoom;

      ctx.fillStyle = 'rgba(66, 58, 108, 0.18)';
      ctx.fillRect(topLeft.x + 14 * this.zoom, topLeft.y + 18 * this.zoom, width, height);
      ctx.fillStyle = '#f5ead8';
      ctx.fillRect(topLeft.x - 12 * this.zoom, topLeft.y - 12 * this.zoom, width + 24 * this.zoom, height + 24 * this.zoom);
      ctx.strokeStyle = '#9f93d1';
      ctx.lineWidth = 8 * this.zoom;
      ctx.strokeRect(topLeft.x - 12 * this.zoom, topLeft.y - 12 * this.zoom, width + 24 * this.zoom, height + 24 * this.zoom);
      ctx.drawImage(image, topLeft.x, topLeft.y, width, height);
    }
    ctx.restore();
  }

  drawRoadDetails(ctx, timeSeconds) {
    ctx.save();
    ctx.strokeStyle = 'rgba(235, 233, 248, 0.7)';
    ctx.lineWidth = 4 * this.zoom;
    ctx.setLineDash([22 * this.zoom, 18 * this.zoom]);
    const drift = (timeSeconds * 28 * this.zoom) % (40 * this.zoom);
    ctx.lineDashOffset = -drift;

    for (let row = 0; row < DISTRICT_GRID.rows; row += 1) {
      const y = WORLD_MARGIN.y + DISTRICT_SIZE.height + row * (DISTRICT_SIZE.height + DISTRICT_GAP) - DISTRICT_GAP / 2;
      const p1 = this.project({ x: WORLD_MARGIN.x - DISTRICT_GAP / 2, y });
      const p2 = this.project({ x: WORLD_BOUNDS.width - WORLD_MARGIN.x + DISTRICT_GAP / 2, y });
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }

    for (let col = 0; col < DISTRICT_GRID.columns; col += 1) {
      const x = WORLD_MARGIN.x + DISTRICT_SIZE.width + col * (DISTRICT_SIZE.width + DISTRICT_GAP) - DISTRICT_GAP / 2;
      const p1 = this.project({ x, y: WORLD_MARGIN.y - DISTRICT_GAP / 2 });
      const p2 = this.project({ x, y: WORLD_BOUNDS.height - WORLD_MARGIN.y + DISTRICT_GAP / 2 });
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }

    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    const cloudDrift = (timeSeconds * 8) % (WORLD_BOUNDS.width + 700);
    const clouds = [
      { x: WORLD_MARGIN.x + 180 + cloudDrift * 0.5, y: 72, w: 120 },
      { x: WORLD_MARGIN.x + 980 + cloudDrift * 0.22, y: 120, w: 88 },
      { x: WORLD_MARGIN.x + 2450 - cloudDrift * 0.34, y: 88, w: 110 },
    ];
    clouds.forEach((cloud) => {
      const projected = this.project({ x: cloud.x % WORLD_BOUNDS.width, y: cloud.y });
      ctx.fillRect(projected.x, projected.y, cloud.w, 12);
      ctx.fillRect(projected.x + 18, projected.y + 10, cloud.w * 0.55, 10);
    });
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
    ctx.fillRect(28, this.height - 34, 220, 10);
    ctx.fillStyle = '#f3a34d';
    ctx.fillRect(28, this.height - 34, 220 * progressRatio, 10);
    ctx.restore();
  }
}
