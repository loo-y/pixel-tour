import { clamp, DEFAULT_CENTER, MAP_BOUNDS } from './utils.js';

const ROAD_SEGMENTS = [
  [
    { lat: 31.265, lng: 121.436 },
    { lat: 31.248, lng: 121.455 },
    { lat: 31.236, lng: 121.472 },
    { lat: 31.223, lng: 121.491 },
    { lat: 31.206, lng: 121.508 },
  ],
  [
    { lat: 31.255, lng: 121.446 },
    { lat: 31.244, lng: 121.465 },
    { lat: 31.229, lng: 121.482 },
    { lat: 31.214, lng: 121.496 },
  ],
  [
    { lat: 31.242, lng: 121.423 },
    { lat: 31.235, lng: 121.448 },
    { lat: 31.229, lng: 121.469 },
    { lat: 31.223, lng: 121.495 },
  ],
  [
    { lat: 31.218, lng: 121.429 },
    { lat: 31.217, lng: 121.45 },
    { lat: 31.22, lng: 121.471 },
    { lat: 31.224, lng: 121.492 },
  ],
];

const RIVER_POINTS = [
  { lat: 31.273, lng: 121.503 },
  { lat: 31.264, lng: 121.497 },
  { lat: 31.253, lng: 121.493 },
  { lat: 31.243, lng: 121.495 },
  { lat: 31.233, lng: 121.499 },
  { lat: 31.224, lng: 121.503 },
  { lat: 31.214, lng: 121.507 },
  { lat: 31.204, lng: 121.511 },
  { lat: 31.194, lng: 121.516 },
];

const LABELS = [
  { text: '外滩', lat: 31.239, lng: 121.488 },
  { text: '陆家嘴', lat: 31.236, lng: 121.503 },
  { text: '新天地', lat: 31.221, lng: 121.474 },
  { text: '徐汇', lat: 31.204, lng: 121.442 },
  { text: '黄浦江', lat: 31.243, lng: 121.502 },
];

let googleMapsPromise;

function loadGoogleMaps(apiKey) {
  if (window.google?.maps) return Promise.resolve(window.google.maps);
  if (googleMapsPromise) return googleMapsPromise;

  googleMapsPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&v=weekly`;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve(window.google.maps);
    script.onerror = () => reject(new Error('Google Maps JavaScript API 加载失败'));
    document.head.appendChild(script);
  });

  return googleMapsPromise;
}

export class MapController {
  constructor(scene) {
    this.scene = scene;
    this.googleMapEl = scene.querySelector('#google-map');
    this.width = scene.clientWidth || 1280;
    this.height = scene.clientHeight || 720;
    this.center = { ...DEFAULT_CENTER };
    this.zoom = 13.2;
    this.mode = 'fallback';
    this.map = null;
    this.overlay = null;
    this.projection = null;
    this.setSceneMode('fallback');
  }

  async init(startPosition) {
    this.center = this.clampCenter(startPosition ?? DEFAULT_CENTER);
    this.resize();
    window.addEventListener('resize', () => this.resize());

    const key = window.PIXEL_TOUR_CONFIG?.googleMapsApiKey || localStorage.getItem('pixel-tour-google-maps-key') || '';
    if (!key) {
      return {
        mode: 'fallback',
        reason: '未配置 Google Maps API Key，已启用像素风上海地图。',
      };
    }

    try {
      await loadGoogleMaps(key);
      this.setupGoogleMap();
      return {
        mode: 'google',
        reason: '已连接 Google Maps 2D roadmap，可在真实底图上探索上海。',
      };
    } catch (error) {
      console.warn(error);
      this.setSceneMode('fallback');
      return {
        mode: 'fallback',
        reason: 'Google Maps 加载失败，已自动切换为离线像素地图。',
      };
    }
  }

  setupGoogleMap() {
    const maps = window.google.maps;
    this.map = new maps.Map(this.googleMapEl, {
      center: this.center,
      zoom: Math.round(this.zoom),
      mapTypeId: 'roadmap',
      disableDefaultUI: true,
      keyboardShortcuts: false,
      gestureHandling: 'greedy',
      clickableIcons: false,
      tilt: 0,
      styles: [
        { elementType: 'geometry', stylers: [{ color: '#122033' }] },
        { elementType: 'labels.text.fill', stylers: [{ color: '#dbeafe' }] },
        { elementType: 'labels.text.stroke', stylers: [{ color: '#08111f' }] },
        { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#20344f' }] },
        { featureType: 'poi', elementType: 'geometry', stylers: [{ color: '#19263a' }] },
        { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#0ea5e9' }] },
        { featureType: 'transit', stylers: [{ visibility: 'off' }] },
      ],
    });

    this.overlay = new maps.OverlayView();
    this.overlay.onAdd = () => {};
    this.overlay.draw = () => {
      this.projection = this.overlay.getProjection();
    };
    this.overlay.onRemove = () => {};
    this.overlay.setMap(this.map);

    this.map.addListener('idle', () => {
      this.projection = this.overlay.getProjection();
    });

    this.setSceneMode('google');
    this.map.setCenter(this.center);
  }

  setSceneMode(mode) {
    this.mode = mode;
    document.body.dataset.mapMode = mode;
    this.googleMapEl.style.opacity = mode === 'google' ? '1' : '0';
  }

  resize() {
    const rect = this.scene.getBoundingClientRect();
    this.width = rect.width || this.width;
    this.height = rect.height || this.height;
    if (this.map) {
      window.google.maps.event.trigger(this.map, 'resize');
      this.map.setCenter(this.center);
    }
  }

  adjustZoom(delta) {
    this.zoom = clamp(this.zoom + delta, 12, 16.2);
    if (this.map) {
      this.map.setZoom(Math.round(this.zoom));
    }
  }

  syncCenter(position) {
    this.center = this.clampCenter(position);
    if (this.map) {
      this.map.setCenter(this.center);
    }
  }

  project(position) {
    if (this.mode === 'google' && this.projection && window.google?.maps) {
      const point = this.projection.fromLatLngToDivPixel(new window.google.maps.LatLng(position.lat, position.lng));
      return {
        x: point.x,
        y: point.y,
        visible: point.x >= -80 && point.x <= this.width + 80 && point.y >= -80 && point.y <= this.height + 80,
      };
    }

    const { latSpan, lngSpan } = this.getVisibleSpan();
    const west = this.center.lng - lngSpan / 2;
    const north = this.center.lat + latSpan / 2;
    const x = ((position.lng - west) / lngSpan) * this.width;
    const y = ((north - position.lat) / latSpan) * this.height;
    return {
      x,
      y,
      visible: x >= -120 && x <= this.width + 120 && y >= -120 && y <= this.height + 120,
    };
  }

  screenToLatLng(point) {
    if (this.mode === 'google' && this.projection && window.google?.maps) {
      const latLng = this.projection.fromDivPixelToLatLng(new window.google.maps.Point(point.x, point.y));
      return { lat: latLng.lat(), lng: latLng.lng() };
    }

    const { latSpan, lngSpan } = this.getVisibleSpan();
    const west = this.center.lng - lngSpan / 2;
    const north = this.center.lat + latSpan / 2;
    return this.clampCenter({
      lat: north - (point.y / this.height) * latSpan,
      lng: west + (point.x / this.width) * lngSpan,
    });
  }

  getVisibleSpan() {
    const zoomFactor = 2 ** (this.zoom - 13.2);
    const lngSpan = 0.08 / zoomFactor;
    const latSpan = (lngSpan * this.height) / Math.max(this.width, 1) * 1.28;
    return { latSpan, lngSpan };
  }

  clampCenter(position) {
    const { latSpan, lngSpan } = this.getVisibleSpan();
    const latPadding = latSpan / 2;
    const lngPadding = lngSpan / 2;
    return {
      lat: clamp(position.lat, MAP_BOUNDS.south + latPadding, MAP_BOUNDS.north - latPadding),
      lng: clamp(position.lng, MAP_BOUNDS.west + lngPadding, MAP_BOUNDS.east - lngPadding),
    };
  }

  drawBackground(ctx, timeSeconds, progressRatio) {
    ctx.clearRect(0, 0, this.width, this.height);

    const vignette = ctx.createLinearGradient(0, 0, this.width, this.height);
    vignette.addColorStop(0, '#060b16');
    vignette.addColorStop(0.6, '#0f172a');
    vignette.addColorStop(1, '#050816');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, this.width, this.height);

    if (this.mode === 'google') {
      ctx.fillStyle = 'rgba(7, 12, 23, 0.22)';
      ctx.fillRect(0, 0, this.width, this.height);
      this.drawVignette(ctx);
      return;
    }

    const glow = ctx.createRadialGradient(this.width * 0.65, this.height * 0.35, 10, this.width * 0.65, this.height * 0.35, this.width * 0.7);
    glow.addColorStop(0, 'rgba(56, 189, 248, 0.16)');
    glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, this.width, this.height);

    this.drawGrid(ctx, timeSeconds);
    this.drawRiver(ctx);
    this.drawRoads(ctx);
    this.drawDistricts(ctx, progressRatio);
    this.drawVignette(ctx);
  }

  drawGrid(ctx, timeSeconds) {
    ctx.save();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
    ctx.lineWidth = 1;
    const gap = 68;
    const offset = (timeSeconds * 8) % gap;
    for (let x = -gap; x <= this.width + gap; x += gap) {
      ctx.beginPath();
      ctx.moveTo(x + offset, 0);
      ctx.lineTo(x + offset, this.height);
      ctx.stroke();
    }
    for (let y = -gap; y <= this.height + gap; y += gap) {
      ctx.beginPath();
      ctx.moveTo(0, y + offset * 0.4);
      ctx.lineTo(this.width, y + offset * 0.4);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawRiver(ctx) {
    ctx.save();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.82)';
    ctx.lineWidth = 54;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    RIVER_POINTS.forEach((point, index) => {
      const projected = this.project(point);
      if (index === 0) ctx.moveTo(projected.x, projected.y);
      else ctx.lineTo(projected.x, projected.y);
    });
    ctx.stroke();

    ctx.strokeStyle = 'rgba(186, 230, 253, 0.12)';
    ctx.lineWidth = 22;
    ctx.stroke();
    ctx.restore();
  }

  drawRoads(ctx) {
    ctx.save();
    ctx.lineCap = 'round';
    ROAD_SEGMENTS.forEach((segment, index) => {
      ctx.strokeStyle = index % 2 === 0 ? 'rgba(248, 250, 252, 0.18)' : 'rgba(251, 191, 36, 0.12)';
      ctx.lineWidth = index % 2 === 0 ? 6 : 4;
      ctx.beginPath();
      segment.forEach((point, pointIndex) => {
        const projected = this.project(point);
        if (pointIndex === 0) ctx.moveTo(projected.x, projected.y);
        else ctx.lineTo(projected.x, projected.y);
      });
      ctx.stroke();
    });
    ctx.restore();
  }

  drawDistricts(ctx, progressRatio) {
    ctx.save();
    LABELS.forEach((label) => {
      const projected = this.project(label);
      if (!projected.visible) return;
      ctx.fillStyle = label.text === '黄浦江' ? 'rgba(186, 230, 253, 0.78)' : 'rgba(248, 250, 252, 0.7)';
      ctx.font = label.text === '黄浦江' ? '600 16px "Noto Sans SC", sans-serif' : '700 18px "Noto Sans SC", sans-serif';
      ctx.fillText(label.text, projected.x - 20, projected.y - 12);
    });

    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.fillRect(24, this.height - 86, 220, 54);
    ctx.fillStyle = 'rgba(248, 250, 252, 0.75)';
    ctx.font = '600 14px "Noto Sans SC", sans-serif';
    ctx.fillText('离线像素地图模式', 42, this.height - 56);
    ctx.fillStyle = 'rgba(251, 191, 36, 0.88)';
    ctx.fillText(`探索进度 ${(progressRatio * 100).toFixed(0)}%`, 42, this.height - 34);
    ctx.restore();
  }

  drawVignette(ctx) {
    const gradient = ctx.createRadialGradient(this.width / 2, this.height / 2, this.height * 0.18, this.width / 2, this.height / 2, this.width * 0.62);
    gradient.addColorStop(0, 'rgba(15, 23, 42, 0)');
    gradient.addColorStop(1, 'rgba(2, 6, 23, 0.62)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, this.width, this.height);
  }
}
