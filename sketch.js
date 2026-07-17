// PaperTouch Touch Tester
// Shows a circle at each active touch point with the underlying pixel
// sampling grid inside. Circles persist while pressed and disappear on release.

const FALLBACK_RADIUS = 24; // px, used when the browser reports no touch radius
const GRID_SPACING = 4;     // px between pixel grid dots inside the circle

// touch.identifier -> { x, y, rx, ry, colorIndex }
const activeTouches = new Map();
let nextColorIndex = 0;

const TOUCH_COLORS = [
  [0, 200, 255],   // cyan
  [255, 120, 0],   // orange
  [120, 255, 80],  // green
  [255, 80, 180],  // pink
  [255, 220, 0],   // yellow
  [150, 100, 255], // purple
  [255, 60, 60],   // red
  [80, 160, 255],  // blue
  [0, 255, 180],   // teal
  [255, 255, 255], // white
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

function touchRadius(touch, axis) {
  const r = axis === 'x' ? touch.radiusX : touch.radiusY;
  return (typeof r === 'number' && r > 1) ? r : FALLBACK_RADIUS;
}

function onTouchStart(e) {
  e.preventDefault();
  for (const t of e.changedTouches) {
    activeTouches.set(t.identifier, {
      x: t.clientX,
      y: t.clientY,
      rx: touchRadius(t, 'x'),
      ry: touchRadius(t, 'y'),
      colorIndex: nextColorIndex++ % TOUCH_COLORS.length,
    });
  }
}

function onTouchMove(e) {
  e.preventDefault();
  for (const t of e.changedTouches) {
    const entry = activeTouches.get(t.identifier);
    if (!entry) continue;
    entry.x = t.clientX;
    entry.y = t.clientY;
    entry.rx = touchRadius(t, 'x');
    entry.ry = touchRadius(t, 'y');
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

  for (const touch of activeTouches.values()) {
    drawTouch(touch);
  }

  drawStatusBar();
}

function drawTouch(touch) {
  const [r, g, b] = TOUCH_COLORS[touch.colorIndex];

  // Pixel grid dots inside the touch ellipse, aligned to the global
  // GRID_SPACING lattice so dots stay fixed to screen pixels as you drag.
  noStroke();
  fill(r, g, b, 200);
  const x0 = Math.ceil((touch.x - touch.rx) / GRID_SPACING) * GRID_SPACING;
  const y0 = Math.ceil((touch.y - touch.ry) / GRID_SPACING) * GRID_SPACING;
  for (let gx = x0; gx <= touch.x + touch.rx; gx += GRID_SPACING) {
    for (let gy = y0; gy <= touch.y + touch.ry; gy += GRID_SPACING) {
      const nx = (gx - touch.x) / touch.rx;
      const ny = (gy - touch.y) / touch.ry;
      if (nx * nx + ny * ny <= 1) {
        circle(gx, gy, 1.5);
      }
    }
  }

  // Touch area outline
  noFill();
  stroke(r, g, b);
  strokeWeight(2);
  ellipse(touch.x, touch.y, touch.rx * 2, touch.ry * 2);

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
