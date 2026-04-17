export const STORAGE_KEY = 'pixel-tour-kenney-state-v1';

export const DISTRICT_SIZE = {
  width: 800,
  height: 520,
};

export const DISTRICT_GAP = 180;
export const WORLD_MARGIN = {
  x: 160,
  y: 160,
};
export const DISTRICT_GRID = {
  columns: 4,
  rows: 3,
};

export const WORLD_BOUNDS = {
  width: WORLD_MARGIN.x * 2 + DISTRICT_GRID.columns * DISTRICT_SIZE.width + (DISTRICT_GRID.columns - 1) * DISTRICT_GAP,
  height: WORLD_MARGIN.y * 2 + DISTRICT_GRID.rows * DISTRICT_SIZE.height + (DISTRICT_GRID.rows - 1) * DISTRICT_GAP,
};

export const DEFAULT_PLAYER_POSITION = { x: 460, y: 330 };

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function lerp(start, end, amount) {
  return start + (end - start) * amount;
}

export function distanceBetweenPoints(a, b) {
  return Math.hypot((b.x ?? 0) - (a.x ?? 0), (b.y ?? 0) - (a.y ?? 0));
}

export function formatPrice(value) {
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY',
    maximumFractionDigits: 0,
  }).format(value);
}

export function getState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function ensureStateShape(state) {
  return {
    discovered: Array.isArray(state?.discovered) ? state.discovered : [],
    lastPosition: state?.lastPosition ?? { ...DEFAULT_PLAYER_POSITION },
    introDismissed: Boolean(state?.introDismissed),
  };
}

export function createElement(tag, className, content) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (typeof content === 'string') element.textContent = content;
  return element;
}

export function getQueryParam(name) {
  const params = new URLSearchParams(window.location.search);
  return params.get(name);
}

export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Image failed to load: ${src}`));
    image.src = src;
  });
}
