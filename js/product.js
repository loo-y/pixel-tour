import { ensureStateShape, formatPrice, getQueryParam, getState } from './utils.js';

async function initProductPage() {
  const response = await fetch('./data/shanghai-pois.json');
  const pois = await response.json();
  const productId = getQueryParam('id') || pois[0]?.id;
  const poi = pois.find((item) => item.id === productId) ?? pois[0];
  const state = ensureStateShape(getState());

  document.querySelector('#product-title').textContent = poi.name;
  document.querySelector('#product-summary').textContent = poi.summary;
  document.querySelector('#product-description').textContent = poi.description;
  document.querySelector('#product-price').textContent = formatPrice(poi.price);
  document.querySelector('#product-rating').textContent = `${poi.rating.toFixed(1)} 分游客口碑`;
  document.querySelector('#product-image').src = poi.image;
  document.querySelector('#product-image').alt = poi.name;
  document.querySelector('#back-link').href = `./index.html?focus=${poi.id}`;
  document.querySelector('#booking-demo').textContent = `分支说明：这个版本基于 Kenney RPG Urban Pack 重制。这里预留给 ${poi.name} 的正式详情页、路线介绍或任务系统入口。`;

  const tags = document.querySelector('#product-tags');
  poi.tags.forEach((tag) => {
    const pill = document.createElement('span');
    pill.className = 'tag-pill';
    pill.textContent = tag;
    tags.appendChild(pill);
  });

  const highlights = document.querySelector('#product-highlights');
  poi.highlights.forEach((highlight) => {
    const item = document.createElement('li');
    item.textContent = highlight;
    highlights.appendChild(item);
  });

  document.querySelector('#discovery-status').textContent = state.discovered.includes(poi.id)
    ? '已在城市地图中解锁'
    : '尚未在城市地图中解锁';
}

initProductPage().catch((error) => {
  console.error(error);
  document.querySelector('#product-title').textContent = '产品信息加载失败';
});
