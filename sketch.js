// PaperTouch Touch Tester
// Shows a circle at each active touch point with the underlying pixel
// sampling grid inside. Circles persist while pressed and disappear on release.
// A ripple expands outward on every touch-down so the trigger location stays
// visible even when a finger or paper mechanism covers the touch point.

const FALLBACK_RADIUS = 24;  // px, used when the browser reports no touch radius
const GRID_SPACING = 4;      // px between pixel grid dots inside the circle
const RIPPLE_DURATION = 600; // ms
const RIPPLE_SCALE = 3.5;    // ripple grows to this multiple of the touch radius

// touch.identifier -> { x, y, r, colorIndex }
const activeTouches = new Map();
// { x, y, r0, colorIndex, startTime }
const ripples = [];
let nextColorIndex = 0;

// Morandi palette: muted, low-saturation tones that stay legible on #111
const TOUCH_COLORS = [
  [214, 166, 166], // dusty rose
  [154, 175, 197], // grey blue
  [163, 181, 154], // sage green
  [211, 196, 168], // oat
  [190, 165, 187], // mauve
  [209, 163, 138], // muted terracotta
  [168, 160, 191], // misty lavender
  [148, 184, 178], // grey teal
  [186, 178, 168], // warm grey
  [222, 216, 202], // ivory
];

function setup() {
  createCanvas(windowWidth, windowHeight);
  pixelDensity(displayDensity());

  const canvasEl = document.querySelector('canvas');
  canvasEl.addEventListener('touchstart', onTouchStart, { passive: false });
  canvasEl.addEventListener('touchmove', onTouchMove, { passive: false });
  canvasEl.addEventListener('touchend', onTouchEnd, { passive: false });
  canvasEl.addEventListener('touchcancel', onTouchEnd, { passive: false });
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

function touchRadius(touch) {
  // Browsers report an elliptical contact patch (radiusX/radiusY); use the
  // larger axis so the marker is always a circle.
  const r = Math.max(touch.radiusX || 0, touch.radiusY || 0);
  return r > 1 ? r : FALLBACK_RADIUS;
}

function onTouchStart(e) {
  e.preventDefault();
  for (const t of e.changedTouches) {
    const r = touchRadius(t);
    const colorIndex = nextColorIndex++ % TOUCH_COLORS.length;
    activeTouches.set(t.identifier, { x: t.clientX, y: t.clientY, r, colorIndex });
    ripples.push({ x: t.clientX, y: t.clientY, r0: r, colorIndex, startTime: millis() });
  }
}

function onTouchMove(e) {
  e.preventDefault();
  for (const t of e.changedTouches) {
    const entry = activeTouches.get(t.identifier);
    if (!entry) continue;
    entry.x = t.clientX;
    entry.y = t.clientY;
    entry.r = touchRadius(t);
  }
}

function onTouchEnd(e) {
  e.preventDefault();
  for (const t of e.changedTouches) {
    activeTouches.delete(t.identifier);
  }
  if (activeTouches.size === 0) nextColorIndex = 0;
}

function draw() {
  background(17);

  drawRipples();

  for (const touch of activeTouches.values()) {
    drawTouch(touch);
  }

  drawStatusBar();
}

function drawRipples() {
  const now = millis();
  noFill();
  for (let i = ripples.length - 1; i >= 0; i--) {
    const rp = ripples[i];
    const t = (now - rp.startTime) / RIPPLE_DURATION;
    if (t >= 1) {
      ripples.splice(i, 1);
      continue;
    }
    const ease = 1 - Math.pow(1 - t, 3); // ease-out cubic
    const radius = rp.r0 * (1 + ease * (RIPPLE_SCALE - 1));
    const [r, g, b] = TOUCH_COLORS[rp.colorIndex];
    stroke(r, g, b, 180 * (1 - ease));
    strokeWeight(2.5 * (1 - ease) + 0.5);
    circle(rp.x, rp.y, radius * 2);
  }
}

function drawTouch(touch) {
  const [r, g, b] = TOUCH_COLORS[touch.colorIndex];

  // Pixel grid dots inside the touch circle, aligned to the global
  // GRID_SPACING lattice so dots stay fixed to screen pixels as you drag.
  noStroke();
  fill(r, g, b, 200);
  const x0 = Math.ceil((touch.x - touch.r) / GRID_SPACING) * GRID_SPACING;
  const y0 = Math.ceil((touch.y - touch.r) / GRID_SPACING) * GRID_SPACING;
  for (let gx = x0; gx <= touch.x + touch.r; gx += GRID_SPACING) {
    for (let gy = y0; gy <= touch.y + touch.r; gy += GRID_SPACING) {
      const dx = gx - touch.x;
      const dy = gy - touch.y;
      if (dx * dx + dy * dy <= touch.r * touch.r) {
        circle(gx, gy, 1.5);
      }
    }
  }

  // Touch area outline
  noFill();
  stroke(r, g, b);
  strokeWeight(2);
  circle(touch.x, touch.y, touch.r * 2);

  // Center cross
  stroke(255);
  strokeWeight(1.5);
  line(touch.x - 6, touch.y, touch.x + 6, touch.y);
  line(touch.x, touch.y - 6, touch.x, touch.y + 6);
}

function drawStatusBar() {
  noStroke();
  fill(255, 140);
  textSize(13);
  textAlign(LEFT, BOTTOM);
  text(
    `touches: ${activeTouches.size} / 10    canvas: ${width} x ${height} @${displayDensity()}x`,
    10,
    height - 10
  );
}
