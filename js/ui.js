import { buttonFeedback, closeSheet, introSequence, openSheet, pulseElement, showToast } from './animations.js';
import { formatPrice } from './utils.js';

export class UIController {
  constructor() {
    this.progressText = document.querySelector('#progress-text');
    this.progressBar = document.querySelector('#progress-bar');
    this.collectionList = document.querySelector('#collection-list');
    this.nearestPoi = document.querySelector('#nearest-poi');
    this.mapStatus = document.querySelector('#map-status');
    this.mapMode = document.querySelector('#map-mode');
    this.toast = document.querySelector('#toast');
    this.sheet = document.querySelector('#product-sheet');
    this.backdrop = document.querySelector('#sheet-backdrop');
    this.closeButton = document.querySelector('#sheet-close');
    this.introOverlay = document.querySelector('#intro-overlay');
    this.introDismiss = document.querySelector('#intro-dismiss');
    this.introDismissed = this.introOverlay.hidden;
    this.zoomIn = document.querySelector('#zoom-in');
    this.zoomOut = document.querySelector('#zoom-out');
    this.recenter = document.querySelector('#recenter-btn');
    this.sheetTitle = document.querySelector('#sheet-title');
    this.sheetDescription = document.querySelector('#sheet-description');
    this.sheetImage = document.querySelector('#sheet-image');
    this.sheetPrice = document.querySelector('#sheet-price');
    this.sheetRating = document.querySelector('#sheet-rating');
    this.sheetTags = document.querySelector('#sheet-tags');
    this.sheetHighlights = document.querySelector('#sheet-highlights');
    this.sheetLink = document.querySelector('#sheet-link');
    this.joystickBase = document.querySelector('#joystick-base');
    this.joystickKnob = document.querySelector('#joystick-knob');

    [this.closeButton, this.introDismiss, this.zoomIn, this.zoomOut, this.recenter, this.sheetLink]
      .filter(Boolean)
      .forEach((button) => buttonFeedback(button));

    this.backdrop.addEventListener('click', () => this.closeCard());
    this.closeButton.addEventListener('click', () => this.closeCard());
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') this.closeCard();
    });
  }

  bindControls({ onZoomIn, onZoomOut, onRecenter, onIntroDismiss, onJoystick }) {
    this.zoomIn.addEventListener('click', onZoomIn);
    this.zoomOut.addEventListener('click', onZoomOut);
    this.recenter.addEventListener('click', onRecenter);
    this.introDismiss.addEventListener('click', () => {
      this.introDismissed = true;
      this.hideIntro();
      onIntroDismiss();
    });
    this.setupJoystick(onJoystick);
  }

  setMapStatus(mode, message) {
    this.mapMode.textContent = mode === 'google' ? 'Google Maps' : '离线像素地图';
    this.mapStatus.textContent = message;
    this.mapMode.classList.toggle('status-pill--accent', mode !== 'google');
  }

  updateProgress(discoveredCount, totalCount, pois, discoveredSet) {
    this.progressText.textContent = `已发现 ${discoveredCount}/${totalCount} 个景点`;
    this.progressBar.style.width = `${(discoveredCount / totalCount) * 100}%`;

    this.collectionList.innerHTML = '';
    pois.forEach((poi) => {
      const item = document.createElement('div');
      item.className = `collect-pill ${discoveredSet.has(poi.id) ? 'collect-pill--active' : ''}`;
      item.textContent = poi.shortName;
      this.collectionList.appendChild(item);
    });
  }

  updateNearest(poi, distance) {
    if (!poi) {
      this.nearestPoi.textContent = '所有景点已解锁，试试点开卡片查看详情页。';
      return;
    }

    const hint = distance <= poi.discoveryRadius
      ? `已进入 ${poi.shortName} 发现范围` : `距离 ${poi.shortName} 约 ${Math.round(distance)} 米`;
    this.nearestPoi.textContent = hint;
  }

  openCard(poi) {
    this.sheetTitle.textContent = poi.name;
    this.sheetDescription.textContent = poi.description;
    this.sheetImage.src = poi.image;
    this.sheetImage.alt = poi.name;
    this.sheetPrice.textContent = formatPrice(poi.price);
    this.sheetRating.textContent = `${poi.rating.toFixed(1)} / 5.0`;
    this.sheetLink.href = poi.productUrl;

    this.sheetTags.innerHTML = '';
    poi.tags.forEach((tag) => {
      const pill = document.createElement('span');
      pill.className = 'tag-pill';
      pill.textContent = tag;
      this.sheetTags.appendChild(pill);
    });

    this.sheetHighlights.innerHTML = '';
    poi.highlights.forEach((highlight) => {
      const item = document.createElement('li');
      item.textContent = highlight;
      this.sheetHighlights.appendChild(item);
    });

    openSheet(this.backdrop, this.sheet);
    pulseElement(this.sheet.querySelector('.sheet-image-wrap'));
  }

  closeCard() {
    closeSheet(this.backdrop, this.sheet);
  }

  flashToast(message) {
    this.toast.textContent = message;
    showToast(this.toast);
  }

  showIntro() {
    this.introOverlay.hidden = false;
    introSequence(this.introOverlay.querySelectorAll('[data-intro-item]'));
  }

  hideIntro() {
    this.introOverlay.hidden = true;
  }

  setupJoystick(onJoystick) {
    let active = false;
    const rectFor = () => this.joystickBase.getBoundingClientRect();

    const update = (clientX, clientY) => {
      const rect = rectFor();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const dx = clientX - centerX;
      const dy = clientY - centerY;
      const radius = rect.width * 0.34;
      const distance = Math.min(radius, Math.hypot(dx, dy));
      const angle = Math.atan2(dy, dx);
      const x = Number((Math.cos(angle) * distance / radius).toFixed(3));
      const y = Number((Math.sin(angle) * distance / radius).toFixed(3));
      this.joystickKnob.style.transform = `translate(${Math.cos(angle) * distance}px, ${Math.sin(angle) * distance}px)`;
      onJoystick({ x, y: -y });
    };

    const end = () => {
      active = false;
      this.joystickKnob.style.transform = 'translate(0px, 0px)';
      onJoystick({ x: 0, y: 0 });
    };

    this.joystickBase.addEventListener('pointerdown', (event) => {
      active = true;
      this.joystickBase.setPointerCapture(event.pointerId);
      update(event.clientX, event.clientY);
    });

    this.joystickBase.addEventListener('pointermove', (event) => {
      if (!active) return;
      update(event.clientX, event.clientY);
    });

    this.joystickBase.addEventListener('pointerup', end);
    this.joystickBase.addEventListener('pointercancel', end);
    this.joystickBase.addEventListener('pointerleave', () => {
      if (active) end();
    });
  }
}
