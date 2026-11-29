const stage = document.getElementById('sketch-reveal');
const renderLayer = document.getElementById('renderLayer');
const wipeLine = document.getElementById('wipeLine');

function clamp(v, min = 0, max = 1) {
  return Math.min(max, Math.max(min, v));
}

function updateScrollWipe() {
  if (!stage || !renderLayer || !wipeLine) return;

  const rect = stage.getBoundingClientRect();
  const scrollable = Math.max(1, rect.height - window.innerHeight);
  const rawP = clamp(-rect.top / scrollable);

  const revealP = clamp((rawP - 0.2) / 0.8);
  const hiddenPct = ((1 - revealP) * 100).toFixed(2);
  const revealPct = (revealP * 100).toFixed(2);

  renderLayer.style.clipPath = `inset(0 ${hiddenPct}% 0 0)`;
  wipeLine.style.left = `${revealPct}%`;
  wipeLine.style.opacity = revealP > 0.005 && revealP < 0.995 ? '1' : '0';
}

window.addEventListener('scroll', updateScrollWipe, { passive: true });
window.addEventListener('resize', updateScrollWipe);
updateScrollWipe();
