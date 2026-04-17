import { clamp, MAP_BOUNDS } from './utils.js';

function drawCell(ctx, x, y, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, 1, 1);
}

export class Player {
  constructor(startPosition) {
    this.position = { ...startPosition };
    this.input = { x: 0, y: 0 };
    this.target = null;
    this.direction = 'down';
    this.speedMeters = 165;
    this.isMoving = false;
    this.step = 0;
    this.celebrationTimer = 0;
  }

  setInput(vector) {
    this.input = { ...vector };
    if (Math.hypot(vector.x, vector.y) > 0.12) {
      this.target = null;
    }
  }

  setTarget(position) {
    this.target = { ...position };
  }

  celebrate() {
    this.celebrationTimer = 0.9;
  }

  update(dt) {
    let velocity = { ...this.input };

    if (Math.hypot(velocity.x, velocity.y) < 0.12 && this.target) {
      const metersX = (this.target.lng - this.position.lng) * 111320 * Math.cos((this.position.lat * Math.PI) / 180);
      const metersY = (this.target.lat - this.position.lat) * 111320;
      const distance = Math.hypot(metersX, metersY);

      if (distance < 18) {
        this.target = null;
      } else {
        velocity = { x: metersX / distance, y: metersY / distance };
      }
    }

    const magnitude = Math.hypot(velocity.x, velocity.y);
    this.isMoving = magnitude > 0.08;

    if (this.isMoving) {
      velocity.x /= magnitude;
      velocity.y /= magnitude;
      const moveMeters = this.speedMeters * dt;
      const latDelta = (velocity.y * moveMeters) / 111320;
      const lngDelta = (velocity.x * moveMeters) / (111320 * Math.cos((this.position.lat * Math.PI) / 180));
      this.position.lat = clamp(this.position.lat + latDelta, MAP_BOUNDS.south, MAP_BOUNDS.north);
      this.position.lng = clamp(this.position.lng + lngDelta, MAP_BOUNDS.west, MAP_BOUNDS.east);

      if (Math.abs(velocity.x) > Math.abs(velocity.y)) {
        this.direction = velocity.x > 0 ? 'right' : 'left';
      } else {
        this.direction = velocity.y > 0 ? 'up' : 'down';
      }
    }

    this.step += dt * (this.isMoving ? 12 : 2.8);
    this.celebrationTimer = Math.max(0, this.celebrationTimer - dt);
  }

  render(ctx, point) {
    const scale = 4;
    const bob = this.isMoving ? Math.sin(this.step) * 1.4 : Math.sin(this.step * 0.6) * 0.45;
    const legSwing = this.isMoving ? Math.sin(this.step) : 0;
    const armSwing = this.isMoving ? Math.sin(this.step + Math.PI / 2) : 0;
    const celebrate = this.celebrationTimer > 0;

    ctx.save();
    ctx.translate(point.x, point.y - 18 + bob);
    ctx.scale(scale, scale);

    ctx.fillStyle = 'rgba(2, 6, 23, 0.38)';
    ctx.fillRect(-3, 9.6, 6, 1.4);

    const leftLeg = celebrate ? -1 : legSwing > 0 ? -1.3 : -0.6;
    const rightLeg = celebrate ? 1 : legSwing < 0 ? 0.7 : 1.35;
    const leftArmY = celebrate ? -0.2 : 1.2 + armSwing * 0.45;
    const rightArmY = celebrate ? -0.2 : 1.2 - armSwing * 0.45;

    drawCell(ctx, -2, -4, '#ffcc8e');
    drawCell(ctx, -1, -4, '#ffcc8e');
    drawCell(ctx, 0, -4, '#ffcc8e');
    drawCell(ctx, 1, -4, '#ffcc8e');
    drawCell(ctx, -2, -3, '#ffcc8e');
    drawCell(ctx, -1, -3, '#ffcc8e');
    drawCell(ctx, 0, -3, '#ffcc8e');
    drawCell(ctx, 1, -3, '#ffcc8e');

    for (let x = -2; x <= 1; x += 1) {
      drawCell(ctx, x, -5, '#ef4444');
    }
    drawCell(ctx, -3, -4, '#ef4444');
    drawCell(ctx, 2, -4, '#ef4444');

    drawCell(ctx, -1, -2, '#0f172a');
    drawCell(ctx, 0, -2, '#0f172a');

    drawCell(ctx, -2, -1, '#2563eb');
    drawCell(ctx, -1, -1, '#2563eb');
    drawCell(ctx, 0, -1, '#2563eb');
    drawCell(ctx, 1, -1, '#2563eb');
    drawCell(ctx, -2, 0, '#2563eb');
    drawCell(ctx, -1, 0, '#38bdf8');
    drawCell(ctx, 0, 0, '#38bdf8');
    drawCell(ctx, 1, 0, '#2563eb');
    drawCell(ctx, -2, 1, '#2563eb');
    drawCell(ctx, -1, 1, '#2563eb');
    drawCell(ctx, 0, 1, '#2563eb');
    drawCell(ctx, 1, 1, '#2563eb');

    if (this.direction === 'left') {
      drawCell(ctx, 2, -1, '#1d4ed8');
      drawCell(ctx, 2, 0, '#1d4ed8');
    } else if (this.direction === 'right') {
      drawCell(ctx, -3, -1, '#1d4ed8');
      drawCell(ctx, -3, 0, '#1d4ed8');
    } else {
      drawCell(ctx, -3, -1, '#1d4ed8');
      drawCell(ctx, -3, 0, '#1d4ed8');
      drawCell(ctx, 2, -1, '#1d4ed8');
      drawCell(ctx, 2, 0, '#1d4ed8');
    }

    drawCell(ctx, -3, leftArmY, '#ffcc8e');
    drawCell(ctx, 2, rightArmY, '#ffcc8e');
    drawCell(ctx, -3, leftArmY + 1, '#ffcc8e');
    drawCell(ctx, 2, rightArmY + 1, '#ffcc8e');

    drawCell(ctx, leftLeg, 2, '#0f172a');
    drawCell(ctx, leftLeg, 3, '#0f172a');
    drawCell(ctx, rightLeg, 2, '#0f172a');
    drawCell(ctx, rightLeg, 3, '#0f172a');

    drawCell(ctx, -2, 4, '#f97316');
    drawCell(ctx, 1, 4, '#f97316');

    if (celebrate) {
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-4.5, -6.5, 1, 1);
      ctx.fillRect(3.5, -7, 1, 1);
      ctx.fillRect(0.5, -8.2, 1, 1);
    }

    ctx.restore();
  }
}
