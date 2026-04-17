export const STORAGE_KEY = 'pixel-tour-state-v1';

export const MAP_BOUNDS = {
  north: 31.275,
  south: 31.185,
  west: 121.42,
  east: 121.525,
};

export const DEFAULT_CENTER = { lat: 31.2304, lng: 121.4737 };
export const DEFAULT_PLAYER_POSITION = { lat: 31.2348, lng: 121.4889 };

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function lerp(start, end, amount) {
  return start + (end - start) * amount;
}

export function easeOutCubic(value) {
  return 1 - Math.pow(1 - value, 3);
}

export function distanceInMeters(a, b) {
  const R = 6371000;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;

  return 2 * R * Math.asin(Math.sqrt(h));
}

export function toRad(value) {
  return (value * Math.PI) / 180;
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
