import { celebrateMarker, loopMarker } from './animations.js';
import { MapController } from './map.js';
import { Player } from './player.js';
import { createPoiMarkers, getClosestUndiscoveredPoi, loadPois, renderPois } from './pois.js';
import { UIController } from './ui.js';
import { clamp, distanceBetweenPoints, ensureStateShape, getNearestRepeatedPosition, getQueryParam, getState, saveState } from './utils.js';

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
  const player = new Player(persisted.lastPosition);
  const mapStatus = await map.init(player.position);
  await player.init();

  const markers = createPoiMarkers(poiLayer, pois, (poi) => {
    if (!discoveredSet.has(poi.id)) {
      ui.flashToast(`先走近 ${poi.shortName}，再解锁这条城市路线`);
      return;
    }
    ui.openCard(poi);
  });

  markers.forEach((marker, id) => loopMarker(marker, discoveredSet.has(id)));

  let joystickInput = { x: 0, y: 0 };
  const keyState = new Set();

  function persist() {
    saveState({
      discovered: [...discoveredSet],
      lastPosition: player.position,
      introDismissed: ui.introDismissed,
    });
  }

  ui.bindControls({
    onZoomIn: () => map.adjustZoom(0.12),
    onZoomOut: () => map.adjustZoom(-0.12),
    onRecenter: () => {
      map.syncCenter(player.position);
      ui.flashToast('镜头已重新跟随当前角色');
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
      player.position = { x: focusPoi.x, y: focusPoi.y + 46 };
      map.syncCenter(player.position);
      if (discoveredSet.has(focusPoi.id)) {
        ui.openCard(focusPoi);
      }
    }
  }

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
    const target = map.screenToWorld({
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    });
    player.setTarget(target);
    ui.flashToast('已标记新的街区探索目标');
  });

  function getKeyboardVector() {
    const vector = { x: 0, y: 0 };
    if (keyState.has('arrowleft') || keyState.has('a')) vector.x -= 1;
    if (keyState.has('arrowright') || keyState.has('d')) vector.x += 1;
    if (keyState.has('arrowup') || keyState.has('w')) vector.y -= 1;
    if (keyState.has('arrowdown') || keyState.has('s')) vector.y += 1;
    return vector;
  }

  function maybeDiscover() {
    for (const poi of pois) {
      if (discoveredSet.has(poi.id)) continue;
      const worldPoi = getNearestRepeatedPosition(poi, player.position);
      const distance = distanceBetweenPoints(player.position, worldPoi);
      if (distance <= poi.discoveryRadius) {
        discoveredSet.add(poi.id);
        ui.updateProgress(discoveredSet.size, pois.length, pois, discoveredSet);
        ui.flashToast(`发现新路线：${poi.shortName}`);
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

  let lastTime = performance.now();
  let lastSavedAt = lastTime;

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
    ui.updateNearest(closest?.poi ?? null, closest?.distance ?? Infinity);

    map.drawBackground(ctx, now / 1000, discoveredSet.size / pois.length);
    renderPois({
      pois,
      markers,
      adapter: map,
      discoveredSet,
      playerPosition: player.position,
    });
    player.render(ctx, map.project(player.position), map.zoom);
    maybeDiscover();

    if (now - lastSavedAt > 1800) {
      persist();
      lastSavedAt = now;
    }

    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

init().catch((error) => {
  console.error(error);
  const toast = document.querySelector('#toast');
  toast.textContent = `Kenney 城市地图加载失败：${error.message ?? '请刷新页面后重试'}`;
  toast.style.opacity = '1';
});
