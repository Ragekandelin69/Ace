/* iOS Safari keyboard bridge for the original game's pilot-name screen.
   Tapping the name-entry line focuses a real input, which opens the native
   iPhone keyboard. Keyboard events bubble to Emscripten/SDL listeners. */
(() => {
  "use strict";
  if (window.__skyAcesKeyboardBridge) return;
  window.__skyAcesKeyboardBridge = true;

  const canvas = document.getElementById("canvas");
  if (!canvas) return;

  const input = document.createElement("input");
  input.type = "text";
  input.autocomplete = "off";
  input.autocapitalize = "characters";
  input.spellcheck = false;
  input.setAttribute("aria-label", "Pilotin nimi");
  input.setAttribute("enterkeyhint", "done");
  input.style.cssText = [
    "position:fixed", "left:50%", "top:50%", "width:2px", "height:2px",
    "padding:0", "border:0", "opacity:0.01", "z-index:100000",
    "font-size:16px", "background:transparent", "color:transparent",
    "caret-color:transparent", "pointer-events:none"
  ].join(";") + ";";
  document.body.appendChild(input);

  let keyboardActive = false;
  function inPilotNameArea(event) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return false;
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    // The pilot-name underline is in the upper-middle/right part of the
    // original game's notebook screen. A little generous for phone scaling.
    return x >= 0.34 && x <= 0.80 && y >= 0.20 && y <= 0.48;
  }

  canvas.addEventListener("pointerdown", event => {
    if (!inPilotNameArea(event)) return;
    // Must happen synchronously inside the user's tap for iOS Safari.
    keyboardActive = true;
    input.value = "";
    try { input.focus({ preventScroll: true }); } catch (_) { input.focus(); }
  }, { passive: true });

  input.addEventListener("keydown", event => {
    if (event.key === "Enter") {
      // Let the game's original Enter handler receive the key first.
      window.setTimeout(() => {
        keyboardActive = false;
        input.blur();
      }, 120);
    } else if (event.key === "Escape") {
      keyboardActive = false;
      input.blur();
    }
  });

  // Keep the hidden bridge from retaining focus after the game is dismissed.
  document.addEventListener("pointerdown", event => {
    if (keyboardActive && event.target !== canvas && event.target !== input) {
      keyboardActive = false;
      input.blur();
    }
  }, true);
})();
