import { clamp, DEFAULT_PLAYER_POSITION, WORLD_BOUNDS, loadImage } from './utils.js';

const FRAME_MAP = {
  down: ['0024', '0051'],
  up: ['0025', '0052'],
  left: ['0026', '0053'],
  right: ['0023', '0050'],
};

export class Player {
  constructor(startPosition) {
    const initial = startPosition ?? DEFAULT_PLAYER_POSITION;
    this.position = {
      x: clamp(initial.x, 30, WORLD_BOUNDS.width - 30),
      y: clamp(initial.y, 30, WORLD_BOUNDS.height - 30),
    };
    this.input = { x: 0, y: 0 };
    this.target = null;
    this.direction = 'down';
    this.speed = 180;
    this.isMoving = false;
    this.step = 0;
    this.celebrationTimer = 0;
    this.frames = {};
  }

  async init() {
    const uniqueFrames = [...new Set(Object.values(FRAME_MAP).flat())];
    await Promise.all(uniqueFrames.map(async (frameId) => {
      this.frames[frameId] = await loadImage(`./kenney_rpg-urban-pack/Tiles/tile_${frameId}.png`);
    }));
  }

  setInput(vector) {
    this.input = { ...vector };
    if (Math.hypot(vector.x, vector.y) > 0.12) {
      this.target = null;
    }
  }

  setTarget(position) {
    this.target = {
      x: clamp(position.x, 30, WORLD_BOUNDS.width - 30),
      y: clamp(position.y, 30, WORLD_BOUNDS.height - 30),
    };
  }

  celebrate() {
    this.celebrationTimer = 0.9;
  }

  update(dt) {
    let velocity = { ...this.input };

    if (Math.hypot(velocity.x, velocity.y) < 0.12 && this.target) {
      const dx = this.target.x - this.position.x;
      const dy = this.target.y - this.position.y;
      const distance = Math.hypot(dx, dy);

      if (distance < 10) {
        this.target = null;
      } else {
        velocity = { x: dx / distance, y: dy / distance };
      }
    }

    const magnitude = Math.hypot(velocity.x, velocity.y);
    this.isMoving = magnitude > 0.08;

    if (this.isMoving) {
      velocity.x /= magnitude;
      velocity.y /= magnitude;
      this.position.x = clamp(this.position.x + velocity.x * this.speed * dt, 30, WORLD_BOUNDS.width - 30);
      this.position.y = clamp(this.position.y + velocity.y * this.speed * dt, 30, WORLD_BOUNDS.height - 30);

      if (Math.abs(velocity.x) > Math.abs(velocity.y)) {
        this.direction = velocity.x > 0 ? 'right' : 'left';
      } else {
        this.direction = velocity.y > 0 ? 'down' : 'up';
      }
    }

    this.step += dt * (this.isMoving ? 9 : 2.6);
    this.celebrationTimer = Math.max(0, this.celebrationTimer - dt);
  }

  render(ctx, point, zoom) {
    const spriteIds = FRAME_MAP[this.direction];
    const frameIndex = this.isMoving ? Math.floor(this.step) % spriteIds.length : 0;
    const sprite = this.frames[spriteIds[frameIndex]];
    if (!sprite) return;

    const drawSize = Math.max(28, 16 * zoom * 1.38);
    const bob = this.isMoving ? Math.sin(this.step * Math.PI) * 1.3 : Math.sin(this.step) * 0.45;

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = 'rgba(34, 42, 69, 0.28)';
    ctx.beginPath();
    ctx.ellipse(point.x, point.y + drawSize * 0.38, drawSize * 0.34, drawSize * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.drawImage(sprite, point.x - drawSize / 2, point.y - drawSize * 0.78 + bob, drawSize, drawSize);

    if (this.celebrationTimer > 0) {
      ctx.fillStyle = '#f8d96b';
      ctx.fillRect(point.x - 8, point.y - drawSize * 0.9, 4, 4);
      ctx.fillRect(point.x + 4, point.y - drawSize * 1.02, 4, 4);
      ctx.fillRect(point.x - 1, point.y - drawSize * 1.1, 4, 4);
    }
    ctx.restore();
  }
}
