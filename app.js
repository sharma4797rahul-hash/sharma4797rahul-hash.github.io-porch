const stage = document.getElementById('sketch-reveal');
const carStack = document.querySelector('.car-stack');
const sketchLayer = document.querySelector('.layer-sketch');
const renderLayer = document.getElementById('renderLayer');
const wipeLine = document.getElementById('wipeLine');
const caption = document.querySelector('.stage-caption');

function clamp(v, min = 0, max = 1) {
  return Math.min(max, Math.max(min, v));
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

// Auto-fallback if image was uploaded to root or as .jpg/.jpeg
function attachImageFallback(img) {
  if (!img) return;
  const fallbacks = ['./assets/gt3rs.jpg', './assets/gt3rs.jpeg', './gt3rs.png', './gt3rs.jpg'];
  let idx = 0;
  img.addEventListener('error', () => {
    if (idx < fallbacks.length) {
      img.src = fallbacks[idx++];
    }
  });
}
attachImageFallback(sketchLayer);
attachImageFallback(renderLayer);

function updateScrollWipe() {
  if (!stage || !renderLayer || !wipeLine) return;

  const rect = stage.getBoundingClientRect();
  const scrollable = Math.max(1, rect.height - window.innerHeight);
  const rawP = clamp(-rect.top / scrollable);

  // Stage 1 (0.0 -> 0.2): Hold sketch and gently zoom in from blueprint scale
  const introP = easeOutCubic(clamp(rawP / 0.2));
  const scale = 0.92 + introP * 0.08 + rawP * 0.05;
  const liftY = (1 - introP) * 18;

  if (carStack) {
    carStack.style.transform = `translate3d(0, ${liftY.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
  }

  // Stage 2 (0.18 -> 0.92): Wipe full-color render in with red laser line
  const revealP = clamp((rawP - 0.18) / 0.74);
  const hiddenPct = ((1 - revealP) * 100).toFixed(2);
  const revealPct = (revealP * 100).toFixed(2);

  renderLayer.style.clipPath = `inset(0 ${hiddenPct}% 0 0)`;
  wipeLine.style.left = `${revealPct}%`;
  wipeLine.style.opacity = revealP > 0.005 && revealP < 0.995 ? '1' : '0';

  if (caption) {
    caption.style.transform = `translate3d(0, ${(-rawP * 24).toFixed(1)}px, 0)`;
  }
}

window.addEventListener('scroll', updateScrollWipe, { passive: true });
window.addEventListener('resize', updateScrollWipe);
updateScrollWipe();
