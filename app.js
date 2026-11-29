const stage = document.getElementById('stage');
const carViewport = document.getElementById('carViewport');
const renderLayer = document.getElementById('renderLayer');
const wipeLine = document.getElementById('wipeLine');
const bgText = document.getElementById('bgText');
const phasePill = document.getElementById('phasePill');
const hotspots = [...document.querySelectorAll('.hotspot')];
const teleVals = [...document.querySelectorAll('.tele-val')];

function clamp(v, min = 0, max = 1) {
  return Math.min(max, Math.max(min, v));
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

// Auto-fallback if image was uploaded at root or as .jpg/.jpeg
document.querySelectorAll('img').forEach(img => {
  const fallbacks = ['./assets/gt3rs.jpg', './assets/gt3rs.jpeg', './gt3rs.png', './gt3rs.jpg'];
  let i = 0;
  img.addEventListener('error', () => {
    if (i < fallbacks.length) img.src = fallbacks[i++];
  });
});

function updateShowcase() {
  if (!stage || !renderLayer || !wipeLine) return;

  const rect = stage.getBoundingClientRect();
  const scrollable = Math.max(1, rect.height - window.innerHeight);
  const p = clamp(-rect.top / scrollable);

  // 1. Dynamic scale & subtle pan across scroll phases
  const intro = easeOutCubic(clamp(p / 0.18));
  const zoom = 0.90 + intro * 0.10 + clamp((p - 0.65) / 0.35) * 0.08;
  const panX = Math.sin(p * Math.PI) * -14;
  if (carViewport) {
    carViewport.style.transform = `translate3d(${panX.toFixed(1)}px, 0, 0) scale(${zoom.toFixed(4)})`;
  }

  // 2. Kinetic background typography parallax
  if (bgText) {
    const bgShift = (0.5 - p) * 180;
    bgText.style.transform = `translate(calc(-50% + ${bgShift.toFixed(1)}px), -52%)`;
  }

  // 3. Sketch-to-Render wipe with red laser scanner (0.15 -> 0.72)
  const revealP = clamp((p - 0.15) / 0.57);
  const hiddenPct = ((1 - revealP) * 100).toFixed(2);
  const revealPct = (revealP * 100).toFixed(2);

  renderLayer.style.clipPath = `inset(0 ${hiddenPct}% 0 0)`;
  wipeLine.style.left = `${revealPct}%`;
  wipeLine.style.opacity = revealP > 0.01 && revealP < 0.99 ? '1' : '0';

  // 4. Phase label & interactive hotspots reveal (0.68 -> 1.0)
  if (phasePill) {
    if (p < 0.18) phasePill.textContent = 'PHASE 01 · ENGINEERING BLUEPRINT';
    else if (p < 0.70) phasePill.textContent = 'PHASE 02 · SURFACE & AERO RENDER';
    else phasePill.textContent = 'PHASE 03 · TECHNICAL INSPECTION (TAP PINS)';
  }

  const showPins = p >= 0.68;
  hotspots.forEach((hs, idx) => {
    const threshold = 0.68 + idx * 0.05;
    hs.classList.toggle('visible', p >= threshold);
    if (!showPins) hs.classList.remove('open');
  });

  // 5. Animated telemetry counters synced with scroll
  const countP = easeOutCubic(clamp(p / 0.75));
  teleVals.forEach(el => {
    const target = parseFloat(el.dataset.target || '0');
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const suffix = el.dataset.suffix || '';
    const current = (target * countP).toFixed(decimals);
    el.textContent = `${current}${suffix}`;
  });
}

// Click/tap support for hotspots on mobile & desktop
hotspots.forEach(hs => {
  const btn = hs.querySelector('.hs-dot');
  if (!btn) return;
  btn.addEventListener('click', e => {
    e.stopPropagation();
    const isOpen = hs.classList.contains('open');
    hotspots.forEach(other => other.classList.remove('open'));
    if (!isOpen) hs.classList.add('open');
  });
});
document.addEventListener('click', () => hotspots.forEach(hs => hs.classList.remove('open')));

// Interactive Paint Configurator
const swatches = [...document.querySelectorAll('.swatch')];
const configCarImg = document.getElementById('configCarImg');
const paintName = document.getElementById('paintName');

swatches.forEach(btn => {
  btn.addEventListener('click', () => {
    swatches.forEach(s => s.classList.remove('active'));
    btn.classList.add('active');
    if (configCarImg) configCarImg.style.filter = btn.dataset.filter || 'none';
    if (paintName) paintName.textContent = btn.dataset.name || '';
  });
});

window.addEventListener('scroll', updateShowcase, { passive: true });
window.addEventListener('resize', updateShowcase);
updateShowcase();
