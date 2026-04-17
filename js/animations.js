const gsap = window.gsap;
const motionAnimate = window.Motion?.animate;
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (gsap) {
  gsap.defaults({
    duration: prefersReducedMotion ? 0.01 : 0.45,
    ease: 'power2.out',
  });
}

export function introSequence(elements) {
  if (!gsap || prefersReducedMotion) return;
  gsap.fromTo(
    elements,
    { opacity: 0, y: 18, scale: 0.98 },
    { opacity: 1, y: 0, scale: 1, duration: 0.7, stagger: 0.08, ease: 'power3.out' },
  );
}

export function loopMarker(marker, discovered = false) {
  if (!gsap || prefersReducedMotion || !marker) return;
  gsap.killTweensOf(marker);
  gsap.to(marker, {
    y: discovered ? -6 : -3,
    repeat: -1,
    yoyo: true,
    duration: discovered ? 0.9 : 1.4,
    ease: 'sine.inOut',
  });
}

export function celebrateMarker(marker) {
  if (!gsap || !marker) return;
  gsap.killTweensOf(marker);
  gsap.timeline()
    .fromTo(marker, { scale: 0.9 }, { scale: 1.26, duration: 0.18, ease: 'back.out(2.2)' })
    .to(marker, { scale: 1, duration: 0.35, ease: 'elastic.out(1, 0.45)' });
}

export function pulseElement(element) {
  if (!gsap || !element) return;
  gsap.fromTo(
    element,
    { scale: 0.97, opacity: 0.88 },
    { scale: 1, opacity: 1, duration: 0.35, ease: 'power2.out' },
  );
}

export function showToast(toast) {
  if (!toast) return;
  if (!gsap || prefersReducedMotion) {
    toast.style.opacity = '1';
    return;
  }

  gsap.killTweensOf(toast);
  gsap.fromTo(
    toast,
    { y: 14, opacity: 0 },
    { y: 0, opacity: 1, duration: 0.35, ease: 'power3.out' },
  );
  gsap.to(toast, { opacity: 0, duration: 0.4, delay: 2.3, ease: 'power2.in' });
}

export function buttonFeedback(button) {
  if (!button || !gsap || prefersReducedMotion) return;
  const down = () => gsap.to(button, { scale: 0.97, duration: 0.08, overwrite: 'auto' });
  const up = () => gsap.to(button, { scale: 1, duration: 0.16, overwrite: 'auto' });
  button.addEventListener('pointerdown', down);
  button.addEventListener('pointerup', up);
  button.addEventListener('pointerleave', up);
}

export function openSheet(backdrop, sheet) {
  if (!backdrop || !sheet) return;
  backdrop.hidden = false;
  sheet.hidden = false;
  sheet.setAttribute('aria-hidden', 'false');

  if (motionAnimate && !prefersReducedMotion) {
    motionAnimate(backdrop, { opacity: [0, 1] }, { duration: 0.2, easing: 'ease-out', fill: 'forwards' });
  }

  if (!gsap || prefersReducedMotion) {
    backdrop.style.opacity = '1';
    sheet.style.transform = 'translateY(0)';
    sheet.style.opacity = '1';
    return;
  }

  gsap.killTweensOf([backdrop, sheet]);
  gsap.set(sheet, { y: 28, opacity: 0 });
  gsap.set(backdrop, { opacity: 0 });
  gsap.timeline()
    .to(backdrop, { opacity: 1, duration: 0.18 }, 0)
    .to(sheet, { y: 0, opacity: 1, duration: 0.48, ease: 'back.out(1.2)' }, 0.02);
}

export function closeSheet(backdrop, sheet) {
  if (!backdrop || !sheet) return;

  if (!gsap || prefersReducedMotion) {
    backdrop.hidden = true;
    sheet.hidden = true;
    sheet.setAttribute('aria-hidden', 'true');
    return;
  }

  gsap.killTweensOf([backdrop, sheet]);
  gsap.timeline({
    onComplete: () => {
      backdrop.hidden = true;
      sheet.hidden = true;
      sheet.setAttribute('aria-hidden', 'true');
    },
  })
    .to(sheet, { y: 30, opacity: 0, duration: 0.22, ease: 'power2.in' }, 0)
    .to(backdrop, { opacity: 0, duration: 0.18 }, 0);
}
