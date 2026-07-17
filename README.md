# PaperTouch Touch Tester

A quick test page for [PaperTouch](https://doi.org/10.1145/3613904.3642571) mechanisms.
Open it fullscreen on a tablet, attach your paper mechanism's screen electrodes,
and watch touch events appear as you actuate the paper switches.

## Live page

**https://dawnyeeeee.github.io/PaperTouch_touch_test/**

Scan to open on a tablet or phone:

<img src="Touch_test.png" alt="QR code for the touch tester page" width="240">

## What it shows

- A colored circle at every active touch point (up to 10 simultaneous touches).
  The circle size follows the browser-reported contact area (`radiusX/Y`) when
  available, useful for checking conductive touch point sizes (4.5–8 mm).
- A pixel sampling grid (4 px lattice) inside each circle showing which
  underlying screen pixels the touch covers.
- The circle persists while the switch is held closed and disappears on release.
- A status bar at the bottom left with the active touch count and canvas size.

## Usage

1. Open the page on the tablet's browser (works on iPad Safari and Android Chrome).
2. Add to Home Screen / use fullscreen mode for best results (avoids browser
   gestures interfering with edge touches).
3. Connect the device's ground bus via the charging-port plug, attach the
   PaperTouch screen electrodes to the display, and actuate the mechanism.

## Local development

```sh
python3 -m http.server 8000
# then open http://localhost:8000/
```

Built with [p5.js](https://p5js.org/) (bundled locally as `p5.min.js`).
