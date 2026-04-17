import { celebrateMarker, loopMarker } from './animations.js';
import { MapController } from './map.js';
import { Player } from './player.js';
import { createPoiMarkers, getClosestUndiscoveredPoi, loadPois, renderPois } from './pois.js';
import { UIController } from './ui.js';
import { clamp, ensureStateShape, getQueryParam, getState, saveState } from './utils.js';

async function init() {
  const scene = document.querySelector('#scene');
  const canvas = document.querySelector('#game-canvas');
  const ctx = canvas.getContext('2d');
  const poiLayer = document.querySelector('#poi-layer');

  const persisted = ensureStateShape(getState());
  const pois = await loadPois();
  const discoveredSet = new Set(persisted.discovered.filter((id) => pois.some((poi) => poi.id === id)));

  const ui = new UIController();
  const map = new MapController(scene);
  const mapStatus = await map.init(persisted.lastPosition);
  const player = new Player(persisted.lastPosition);

  const markers = createPoiMarkers(poiLayer, pois, (poi) => {
    if (!discoveredSet.has(poi.id)) {
      ui.flashToast(`靠近 ${poi.shortName} 后即可解锁产品卡片`);
      return;
    }
    ui.openCard(poi);
  });

  markers.forEach((marker, id) => loopMarker(marker, discoveredSet.has(id)));

  ui.bindControls({
    onZoomIn: () => map.adjustZoom(0.35),
    onZoomOut: () => map.adjustZoom(-0.35),
    onRecenter: () => {
      map.syncCenter(player.position);
      ui.flashToast('已重新聚焦当前探索位置');
    },
    onIntroDismiss: persist,
    onJoystick: (vector) => {
      joystickInput = vector;
    },
  });

  ui.setMapStatus(mapStatus.mode, mapStatus.reason);
  ui.updateProgress(discoveredSet.size, pois.length, pois, discoveredSet);
  const initialClosest = getClosestUndiscoveredPoi(pois, player.position, discoveredSet);
  ui.updateNearest(initialClosest?.poi, initialClosest?.distance ?? Infinity);

  if (!persisted.introDismissed) {
    ui.showIntro();
  } else {
    ui.hideIntro();
  }

  const focusId = getQueryParam('focus');
  if (focusId) {
    const focusPoi = pois.find((poi) => poi.id === focusId);
    if (focusPoi) {
      map.syncCenter(focusPoi);
      if (discoveredSet.has(focusPoi.id)) {
        ui.openCard(focusPoi);
        ui.flashToast(`已定位到 ${focusPoi.shortName}`);
      } else {
        ui.flashToast(`已为你标记 ${focusPoi.shortName}，靠近后即可解锁`);
      }
    }
  }

  let joystickInput = { x: 0, y: 0 };
  const keyState = new Set();

  const resizeCanvas = () => {
    const rect = scene.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    map.resize();
  };

  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  window.addEventListener('keydown', (event) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'].includes(event.key)) {
      event.preventDefault();
      keyState.add(event.key.toLowerCase());
    }
  });

  window.addEventListener('keyup', (event) => {
    keyState.delete(event.key.toLowerCase());
  });

  scene.addEventListener('pointerdown', (event) => {
    if (event.target.closest('button, a, [data-ui-block]')) return;
    const rect = scene.getBoundingClientRect();
    const target = map.screenToLatLng({
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    });
    player.setTarget(target);
    ui.flashToast('已设置新的探索目标');
  });

  function getKeyboardVector() {
    const vector = { x: 0, y: 0 };
    if (keyState.has('arrowleft') || keyState.has('a')) vector.x -= 1;
    if (keyState.has('arrowright') || keyState.has('d')) vector.x += 1;
    if (keyState.has('arrowup') || keyState.has('w')) vector.y += 1;
    if (keyState.has('arrowdown') || keyState.has('s')) vector.y -= 1;
    return vector;
  }

  let lastTime = performance.now();
  let lastSavedAt = lastTime;
  function persist() {
    saveState({
      discovered: [...discoveredSet],
      lastPosition: player.position,
      introDismissed: ui.introDismissed,
    });
    lastSavedAt = performance.now();
  }

  function maybeDiscover() {
    for (const poi of pois) {
      if (discoveredSet.has(poi.id)) continue;
      const dx = poi.lng - player.position.lng;
      const dy = poi.lat - player.position.lat;
      const lngMeters = dx * 111320 * Math.cos((player.position.lat * Math.PI) / 180);
      const latMeters = dy * 111320;
      const distance = Math.hypot(lngMeters, latMeters);
      if (distance <= poi.discoveryRadius) {
        discoveredSet.add(poi.id);
        ui.updateProgress(discoveredSet.size, pois.length, pois, discoveredSet);
        ui.flashToast(`发现新景点：${poi.shortName}`);
        ui.openCard(poi);
        player.celebrate();
        const marker = markers.get(poi.id);
        marker.classList.add('poi-marker--discovered');
        celebrateMarker(marker);
        loopMarker(marker, true);
        persist();
      }
    }
  }

  function frame(now) {
    const dt = Math.min(0.04, (now - lastTime) / 1000);
    lastTime = now;

    const keyboardVector = getKeyboardVector();
    player.setInput({
      x: clamp(keyboardVector.x + joystickInput.x, -1, 1),
      y: clamp(keyboardVector.y + joystickInput.y, -1, 1),
    });
    player.update(dt);
    map.syncCenter(player.position);

    const closest = getClosestUndiscoveredPoi(pois, player.position, discoveredSet);
    if (closest) {
      ui.updateNearest(closest.poi, closest.distance);
    } else {
      ui.updateNearest(null, Infinity);
    }

    map.drawBackground(ctx, now / 1000, discoveredSet.size / pois.length);
    renderPois({
      pois,
      markers,
      adapter: map,
      discoveredSet,
      playerPosition: player.position,
    });

    player.render(ctx, map.project(player.position));
    maybeDiscover();

    if (now - lastSavedAt > 1800) {
      persist();
    }

    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

init().catch((error) => {
  console.error(error);
  const toast = document.querySelector('#toast');
  toast.textContent = '启动失败，请刷新页面后重试';
  toast.style.opacity = '1';
});
