import { createElement, distanceBetweenPoints, getNearestRepeatedPosition } from './utils.js';

export async function loadPois() {
  const response = await fetch('./data/shanghai-pois.json');
  if (!response.ok) {
    throw new Error('POI 数据加载失败');
  }
  return response.json();
}

export function createPoiMarkers(layer, pois, handleClick) {
  const markers = new Map();

  pois.forEach((poi) => {
    const button = createElement('button', 'poi-marker');
    button.type = 'button';
    button.dataset.poiId = poi.id;
    button.innerHTML = `
      <span class="poi-marker__beacon"></span>
      <span class="poi-marker__dot"></span>
      <span class="poi-marker__label pixel-font">${poi.shortName}</span>
    `;
    button.addEventListener('click', () => handleClick(poi));
    layer.appendChild(button);
    markers.set(poi.id, button);
  });

  return markers;
}

export function renderPois({ pois, markers, adapter, discoveredSet, playerPosition }) {
  pois.forEach((poi) => {
    const marker = markers.get(poi.id);
    const worldPoi = getNearestRepeatedPosition(poi, playerPosition);
    const screenPoint = adapter.project(worldPoi);
    const distance = distanceBetweenPoints(playerPosition, worldPoi);
    const discovered = discoveredSet.has(poi.id);
    const nearby = !discovered && distance <= poi.discoveryRadius * 1.5;

    marker.style.left = `${screenPoint.x}px`;
    marker.style.top = `${screenPoint.y}px`;
    marker.classList.toggle('poi-marker--hidden', !screenPoint.visible);
    marker.classList.toggle('poi-marker--discovered', discovered);
    marker.classList.toggle('poi-marker--nearby', nearby);
  });
}

export function getClosestUndiscoveredPoi(pois, playerPosition, discoveredSet) {
  let closest = null;

  for (const poi of pois) {
    if (discoveredSet.has(poi.id)) continue;
    const worldPoi = getNearestRepeatedPosition(poi, playerPosition);
    const distance = distanceBetweenPoints(playerPosition, worldPoi);
    if (!closest || distance < closest.distance) {
      closest = { poi, distance };
    }
  }

  return closest;
}
