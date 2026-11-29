/* Sky Aces mobile controls patch for the Triplane Classic WebAssembly build.
   Add this script to the original game's index.html after its main game loader. */
(() => {
  "use strict";
  if (window.__skyAcesTouchInstalled) return;
  window.__skyAcesTouchInstalled = true;

  const keyCodes = {
    x: { code: "KeyX", keyCode: 88 },
    w: { code: "KeyW", keyCode: 87 },
    s: { code: "KeyS", keyCode: 83 },
    Tab: { code: "Tab", keyCode: 9 },
    "1": { code: "Digit1", keyCode: 49 },
    "2": { code: "Digit2", keyCode: 50 },
    Enter: { code: "Enter", keyCode: 13 },
    Escape: { code: "Escape", keyCode: 27 }
  };
  const held = new Set();

  function gameTarget() {
    // The Emscripten canvas is focusable; bubbling lets document/window
    // keyboard listeners used by SDL receive the synthetic key event.
    return document.querySelector("#canvas") || document.querySelector("canvas") ||
           document.activeElement || document.body;
  }
  function sendKey(type, key) {
    const info = keyCodes[key];
    if (!info) return;
    const target = gameTarget();
    if (target && target.focus) {
      try { target.focus({ preventScroll: true }); } catch (_) { target.focus(); }
    }
    const event = new KeyboardEvent(type, {
      key, code: info.code, bubbles: true, cancelable: true,
      composed: true, repeat: false
    });
    try {
      Object.defineProperty(event, "keyCode", { get: () => info.keyCode });
      Object.defineProperty(event, "which", { get: () => info.keyCode });
    } catch (_) {}
    target.dispatchEvent(event);
  }
  function press(key) {
    if (held.has(key)) return;
    held.add(key);
    sendKey("keydown", key);
  }
  function release(key) {
    if (!held.has(key)) return;
    held.delete(key);
    sendKey("keyup", key);
  }
  function tap(key, duration = 160) {
    press(key);
    window.setTimeout(() => release(key), duration);
  }
  function releaseAll() {
    [...held].forEach(release);
  }

  const root = document.createElement("div");
  root.id = "sky-aces-touch";
  root.innerHTML = `
    <div class="sa-rotate">Käännä puhelin vaakasuuntaan pelataksesi</div>
    <div class="sa-left">
      <div class="sa-nav">
        <button class="sa-menu-btn sa-back" type="button">TAKAISIN</button>
        <button class="sa-menu-btn sa-next" type="button">SEURAAVA</button>
        <button class="sa-menu-btn sa-home" type="button">ALKUUN</button>
      </div>
      <div class="sa-stick" role="application" aria-label="Lento-ohjain">
        <div class="sa-stick-ring"></div>
        <div class="sa-stick-knob"></div>
      </div>
      <div class="sa-hint">LENTO-OHJAUS</div>
    </div>
    <div class="sa-right">
      <button class="sa-btn sa-power" type="button">TEHO<br><small>pidä pohjassa</small></button>
      <button class="sa-btn sa-fire" type="button">KONEKIVÄÄRI</button>
      <button class="sa-btn sa-bomb" type="button">POMMI</button>
    </div>
    <div class="sa-brand" aria-hidden="true"><span>SKY</span> ACES</div>`;
  document.body.appendChild(root);

  // Branded mobile title screen replaces the old developer-link landing area.
  const intro = document.createElement("div");
  intro.id = "sky-aces-intro";
  intro.innerHTML = `
    <div class="sa-intro-card">
      <img class="sa-intro-art" src="sky-aces-dogfight.png" alt="Punainen kolmataso hyökkää viholliskoneen kimppuun">
      <div class="sa-kicker">CLASSIC FLIGHT COMBAT</div>
      <div class="sa-logo">SKY <b>ACES</b></div>
      <div class="sa-rule"></div>
      <div class="sa-tagline">TAIVAALLA RATKAISEE LENTÄJÄ</div>
      <button type="button" class="sa-start">ALOITA LENTO <span>›</span></button>
      <div class="sa-intro-foot">MOBIILIVERSIO · KÄÄNNÄ PUHELIN VAAKASUUNTAAN</div>
    </div>`;
  document.body.appendChild(intro);
  const startGame = () => {
    if (!intro.isConnected) return;
    intro.classList.add("sa-intro-hide");
    window.setTimeout(() => intro.remove(), 260);
    tap("Enter");
  };
  intro.querySelector(".sa-start").addEventListener("click", startGame);
  intro.addEventListener("pointerup", e => { if (e.target === intro) startGame(); });

  const stick = root.querySelector(".sa-stick");
  const knob = root.querySelector(".sa-stick-knob");
  const power = root.querySelector(".sa-power");
  const fire = root.querySelector(".sa-fire");
  const bomb = root.querySelector(".sa-bomb");
  const back = root.querySelector(".sa-back");
  const next = root.querySelector(".sa-next");
  const home = root.querySelector(".sa-home");

  let stickPointer = null;
  let center = { x: 0, y: 0 };
  let axis = { x: 0, y: 0 };
  let rollArmed = true;
  // Larger dead zone and longer travel reduce accidental steering.
  const DEAD = 0.88;
  const MAX = 64;

  function updateStick(e) {
    const rect = stick.getBoundingClientRect();
    const dx = e.clientX - center.x;
    const dy = e.clientY - center.y;
    const len = Math.hypot(dx, dy) || 1;
    const scale = Math.min(1, MAX / len);
    const x = dx * scale;
    const y = dy * scale;
    knob.style.transform = `translate(${x}px, ${y}px)`;

    const nx = Math.max(-1, Math.min(1, dx / MAX));
    const ny = Math.max(-1, Math.min(1, dy / MAX));
    axis = { x: nx, y: ny };

    if (ny < -DEAD) { press("x"); release("w"); }
    else if (ny > DEAD) { press("w"); release("x"); }
    else { release("x"); release("w"); }

    // The original game has one roll key (S), not separate left/right steering.
    // A horizontal push triggers one roll; return the stick toward center to re-arm.
    const horizontal = Math.abs(nx) > 0.92 && Math.abs(nx) > Math.abs(ny) * 1.8;
    if (horizontal && rollArmed) {
      tap("s");
      rollArmed = false;
    } else if (Math.abs(nx) < 0.30) {
      rollArmed = true;
    }
  }

  stick.addEventListener("pointerdown", e => {
    e.preventDefault();
    stickPointer = e.pointerId;
    stick.setPointerCapture(stickPointer);
    const r = stick.getBoundingClientRect();
    center = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    rollArmed = true;
    updateStick(e);
  });
  stick.addEventListener("pointermove", e => {
    if (e.pointerId === stickPointer) { e.preventDefault(); updateStick(e); }
  });
  function endStick(e) {
    if (e.pointerId !== stickPointer) return;
    stickPointer = null;
    knob.style.transform = "translate(0, 0)";
    release("x"); release("w");
    axis = { x: 0, y: 0 };
    rollArmed = true;
  }
  stick.addEventListener("pointerup", endStick);
  stick.addEventListener("pointercancel", endStick);
  stick.addEventListener("lostpointercapture", endStick);

  function bindHold(button, key) {
    button.addEventListener("pointerdown", e => {
      e.preventDefault();
      button.setPointerCapture(e.pointerId);
      button.classList.add("pressed");
      press(key);
    });
    const up = e => {
      e.preventDefault();
      button.classList.remove("pressed");
      release(key);
    };
    button.addEventListener("pointerup", up);
    button.addEventListener("pointercancel", up);
    button.addEventListener("lostpointercapture", up);
  }
  function bindTap(button, key) {
    button.addEventListener("pointerdown", e => {
      e.preventDefault();
      button.setPointerCapture(e.pointerId);
      button.classList.add("pressed");
      tap(key);
    });
    const up = () => button.classList.remove("pressed");
    button.addEventListener("pointerup", up);
    button.addEventListener("pointercancel", up);
    button.addEventListener("lostpointercapture", up);
  }

  bindHold(power, "Tab");
  // Firing is held for as long as the finger is down; this is more reliable
  // than a short synthetic tap and allows simultaneous throttle + firing.
  bindHold(fire, "2");
  bindTap(bomb, "1");
  bindTap(back, "Escape");
  bindTap(next, "Enter");
  home.addEventListener("click", () => window.location.reload());

  window.addEventListener("blur", releaseAll);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) releaseAll();
  });
})();
