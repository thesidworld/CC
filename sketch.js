let tiles;
let activeTile = null;
let hoverLabel = null;

function setup() {
  noCanvas();

  tiles = selectAll('.tile');

  const firstSlot = document.querySelector('.tile .p5-slot');
  if (firstSlot) {
    firstSlot.dataset.sketch = 'paintTool';
    firstSlot.dataset.autoplay = 'true';
  }

  tiles.forEach(tile => {
    const el = tile.elt;

    el.addEventListener('mouseenter', () => {
      activeTile = tile;

      const text = el.dataset.label || '';
      if (text) {
        hoverLabel = createDiv(text);
        hoverLabel.addClass('hover-label');
        hoverLabel.parent(tile);
        hoverLabel.style('position', 'absolute');
        hoverLabel.style('left', '0px');
        hoverLabel.style('top',  '0px');
        hoverLabel.style('pointer-events', 'none');
        hoverLabel.style('transform', 'translate(-50%, -110%)');
      }

      P5Tiles.mount(tile);
    });

    el.addEventListener('mousemove', (e) => {
      if (!hoverLabel || activeTile !== tile) return;
      hoverLabel.style('left', `${e.offsetX}px`);
      hoverLabel.style('top',  `${e.offsetY - 12}px`);
    });

    el.addEventListener('mouseleave', () => {
      if (hoverLabel) hoverLabel.remove();
      hoverLabel = null;
      activeTile = null;
      P5Tiles.pause(tile);
    });
  });

  document.querySelectorAll('.p5-slot[data-autoplay="true"]').forEach(slot => {
    const tile = slot.closest('.tile');
    if (tile) P5Tiles.mount(tile);
  });
}

// TILE SKETCHES

// SKETCH 1
const Registry = {};

Registry.gridRotate = function (p, slot) {
  let sw = 1;

  p.setup = function () {
    const cnv = p.createCanvas(slot.clientWidth, slot.clientHeight);
    cnv.parent(slot);
    p.rectMode(p.CENTER);
    p.noFill();
    p.stroke(255);
    p.strokeWeight(sw);
  };

  p.draw = function () {
    p.clear();
    const angle = p.map(p.mouseX, 0, p.width, 0, p.HALF_PI);
    const step = 50;

    for (let x = 0; x <= p.width; x += step) {
      for (let y = 0; y <= p.height; y += step) {
        p.push();
        p.translate(x + 10, y + 10);
        p.rotate(angle);
        p.rect(0, 0, p.width / 10, p.height / 10);
        p.pop();
      }
    }
  };

  p.windowResized = function () {
    p.resizeCanvas(slot.clientWidth, slot.clientHeight);
  };

  p.mousePressed  = () => { sw = 2; p.strokeWeight(sw); };
  p.mouseReleased = () => { sw = 1; p.strokeWeight(sw); };
};

// SKETCH 2

Registry.colorWords = function (p, slot) {
  const box = 205;
  const words = ["PINK","BLUE","GREY","RED","GREEN","WHITE"];

  p.setup = function () {
    const cnv = p.createCanvas(slot.clientWidth, slot.clientHeight);
    cnv.parent(slot);
    p.noStroke();
    p.frameRate(2);
    p.textAlign(p.CENTER, p.CENTER);
    p.textSize(16);
  };

  p.draw = function () {
    p.background(0);

    for (let x = 0; x < p.width; x += box) {
      for (let y = 0; y < p.height; y += box) {
        p.fill(p.random(255), p.random(255), p.random(255));
        p.noStroke();
        p.rect(x, y, box, box);

        p.stroke(p.random(255), p.random(255), p.random(255));
        p.strokeWeight(2);
        p.noFill();
        p.ellipse(x + box/2, y + box/2, 160, 160);

        p.noStroke();
        p.fill(p.random(255), p.random(255), p.random(255));
        const word = words[(Math.random() * words.length) | 0];
        p.text(word, x + box/2, y + box/2);
      }
    }
  };

  p.windowResized = function () {
    p.resizeCanvas(slot.clientWidth, slot.clientHeight);
  };
};

// SKETCH 3

Registry.bubblesSound = function (p, slot) {
  let bubble1, bubble2;
  const bubbles = [];

  class Bubble {
    constructor(x, y, r, baseColor) {
      this.x = x; this.y = y; this.r = r; this.col = baseColor;
      this.sound = new p5.Oscillator('triangle');
      this.f = p.random(200, 1000);
      this.sound.start();
      this.sound.freq(this.f);
      this.sound.amp(0);
    }
    move() {
      this.x += p.random(-15, 15);
      this.y += p.random(-15, 15);
      this.x = p.constrain(this.x, this.r, p.width - this.r);
      this.y = p.constrain(this.y, this.r, p.height - this.r);
    }
    setColor(c) { this.col = c; }
    show() { p.noStroke(); p.fill(this.col); p.ellipse(this.x, this.y, this.r * 2); }
  }

  p.setup = function () {
    const cnv = p.createCanvas(slot.clientWidth, slot.clientHeight);
    cnv.parent(slot);
    bubble1 = new Bubble(p.width/2, p.height/2, 40, p.color("#CEFF45"));
    bubble2 = new Bubble(p.width - p.width/2, p.height/2, 20, p.color("#FF64A7"));
  };

  p.draw = function () {
    p.background(0);

    for (const b of bubbles) { b.move(); b.show(); }

    bubble1.move(); bubble2.move();

    const d = p.dist(bubble1.x, bubble1.y, bubble2.x, bubble2.y);
    if (d < bubble1.r + bubble2.r) {
      bubble1.setColor(p.color("#5283FF"));
      bubble2.setColor(p.color("#5283FF"));
    } else {
      bubble1.setColor(p.color("#CEFF45"));
      bubble2.setColor(p.color("#FF64A7"));
    }

    bubble1.show(); bubble2.show();
  };

  p.mousePressed = function () {
    bubbles.push(
      new Bubble(
        p.mouseX, p.mouseY,
        p.random(10, 40),
        p.color(p.random(255), p.random(255), p.random(255))
      )
    );
  };

  p.windowResized = function () {
    p.resizeCanvas(slot.clientWidth, slot.clientHeight);
  };

  p._userCleanup = function () {
    [bubble1, bubble2, ...bubbles].forEach(b => {
      if (b && b.sound) { b.sound.stop(); b.sound.dispose && b.sound.dispose(); }
    });
  };
};

// SKETCH 4

Registry.lerpEllipses = function (p, slot) {
  let b, c, f, g;

  p.setup = function () {
    const cnv = p.createCanvas(slot.clientWidth, slot.clientHeight);
    cnv.parent(slot);
    b = p.color(255, 78, 78);
    c = p.color(248, 112, 255);
    f = p.color(55, 222, 164);
    g = p.color(255, 161, 38);
    p.noStroke();
  };

  p.draw = function () {
    const amt2 = p.map(p.mouseY, 0, p.height, 0, 2);
    p.background(p.lerpColor(f, g, amt2));

    const amt = p.map(p.mouseX, 0, p.width, 0, 2);
    p.fill(p.lerpColor(b, c, amt));
    p.ellipse(p.mouseX, p.mouseY, p.pmouseX, p.pmouseY);

    const amt3 = p.map(p.mouseX, 0, p.width, 0, 2);
    p.fill(p.lerpColor(f, b, amt3));
    p.ellipse(p.mouseX, p.mouseY, p.pmouseY, p.pmouseX);
  };

  p.windowResized = function () {
    p.resizeCanvas(slot.clientWidth, slot.clientHeight);
  };
};

// SKETCH 5

Registry.paintTool = function (p, slot) {
  let brush, thickness;

  const BTN = 40;             
  const GAP = 2;
  const BIG_ERASER_H = 70;
  const SMALL_ERASER_H = 20;

  p.setup = function () {
    const cnv = p.createCanvas(slot.clientWidth, slot.clientHeight);
    cnv.parent(slot);
    p.background(240);
    brush = p.color(255, 255, 255);
    thickness = 10;
  };

  p.draw = function () {
    // Black
    p.noStroke(); p.fill(0); p.rect(0, 0, BTN, BTN);
    // Blue
    p.noStroke(); p.fill(0,0,255); p.rect(BTN + GAP, 0, BTN, BTN);
    // Red
    p.noStroke(); p.fill(255,0,0); p.rect(2*(BTN+GAP), 0, BTN, BTN);
    // White (top-right)
    p.fill(255); p.stroke(0); p.strokeWeight(2); p.rect(p.width - BTN, 0, BTN, BTN);
    // Big eraser
    p.fill(240); p.stroke(0); p.strokeWeight(2);
    p.rect(p.width - BTN, p.height - (BIG_ERASER_H + SMALL_ERASER_H + GAP), BTN, BIG_ERASER_H);
    // Small eraser
    p.fill(240); p.stroke(0); p.strokeWeight(2);
    p.rect(p.width - BTN, p.height - SMALL_ERASER_H, BTN, SMALL_ERASER_H);
  };

  p.mouseDragged = function () {
    p.stroke(brush);
    p.strokeWeight(thickness);
    p.line(p.mouseX, p.mouseY, p.pmouseX, p.pmouseY);
  };

  p.mousePressed = function () {
    // Top strip
    if (p.mouseY >= 0 && p.mouseY <= BTN) {
      if (p.mouseX >= 0 && p.mouseX < BTN) {
        brush = p.color(0,0,0);
      } else if (p.mouseX >= (BTN+GAP) && p.mouseX < (BTN+GAP+BTN)) {
        brush = p.color(0,0,255);
      } else if (p.mouseX >= 2*(BTN+GAP) && p.mouseX < 2*(BTN+GAP)+BTN) {
        brush = p.color(255,0,0);
      } else if (p.mouseX >= p.width - BTN && p.mouseX <= p.width) {
        brush = p.color(255);
      }
    }


    if (p.mouseX >= p.width - BTN && p.mouseX <= p.width) {
      if (
        p.mouseY >= p.height - (BIG_ERASER_H + SMALL_ERASER_H + GAP) &&
        p.mouseY <= p.height - SMALL_ERASER_H
      ) {
        brush = p.color(240); thickness = 100;
      } else if (p.mouseY >= p.height - SMALL_ERASER_H && p.mouseY <= p.height) {
        brush = p.color(240); thickness = 20;
      }
    }
  };

  p.windowResized = function () {
    p.resizeCanvas(slot.clientWidth, slot.clientHeight);
  };
};

// SKETCH 5

Registry.roundround = function (p, slot) {
  let bubble1, bubble2, bubble3;

  class Bubble {
    constructor(x, y, r, strokeCol) {
      this.x = x;
      this.y = y;
      this.r = r;
      this.strokeCol = strokeCol || p.color(255);
    }
    move() {
      this.x = this.x + p.random(-15, 15);
      this.y = this.y + p.random(-10, 10);
    }
    show() {
      p.noFill();
      p.strokeWeight(4);
      p.stroke(this.strokeCol);
      p.ellipse(this.x, this.y, this.r * 2);
    }
  }

  p.setup = function () {
    const cnv = p.createCanvas(slot.clientWidth, slot.clientHeight);
    cnv.parent(slot);
    p.background(0);
    bubble1 = new Bubble(p.width * 0.33, p.height * 0.5, Math.min(p.width, p.height) * 0.18, p.color(255, 196, 79));
    bubble2 = new Bubble(p.width * 0.66, p.height * 0.5, Math.min(p.width, p.height) * 0.18, p.color(255));
    bubble3 = new Bubble(p.width * 0.50, p.height * 0.5, Math.min(p.width, p.height) * 0.18, p.color(68, 112, 255));
  };

  p.draw = function () {
    bubble1.move(); bubble1.show();
    bubble2.move(); bubble2.show();
    bubble3.move(); bubble3.show();
  };

  p.windowResized = function () {
    p.resizeCanvas(slot.clientWidth, slot.clientHeight);
  };
};


const P5Tiles = (() => {
  const instances = new Map(); // slotEl -> { p5, ro }

function getSlot(tile) {
  const el = tile && tile.elt ? tile.elt : tile;   // normalize
  return el ? el.querySelector('.p5-slot') : null;
}


  function mount(tile) {
    const slot = getSlot(tile);
    if (!slot) return;

    if (instances.has(slot)) {
      instances.get(slot).p5.loop();
      return;
    }

    const name = slot.dataset.sketch;
    const factory = Registry[name];
    if (!factory) {
      console.warn(`No sketch named "${name}" in Registry.`);
      return;
    }

    const inst = new p5((p) => factory(p, slot), slot);

    const ro = new ResizeObserver(() => {
      if (inst && inst.resizeCanvas) {
        const w = slot.clientWidth || 1;
        const h = slot.clientHeight || 1;
        inst.resizeCanvas(w, h);
      }
    });
    ro.observe(slot);

    instances.set(slot, { p5: inst, ro });
  }

  function pause(tile) {
    const slot = getSlot(tile);
    if (!slot) return;
    const rec = instances.get(slot);
    if (rec) rec.p5.noLoop();
  }

  function unmount(tile) {
    const slot = getSlot(tile);
    if (!slot) return;
    const rec = instances.get(slot);
    if (!rec) return;

    if (typeof rec.p5._userCleanup === 'function') {
      try { rec.p5._userCleanup(); } catch(e){}
    }
    rec.p5.noLoop();
    rec.p5.remove();
    rec.ro.disconnect();
    instances.delete(slot);
  }

  return { mount, pause, unmount };
})();
