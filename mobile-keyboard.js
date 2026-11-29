/* iOS keyboard bridge: forward real typed characters to the game's canvas. */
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
  input.style.cssText = "position:fixed;left:50%;top:50%;width:1px;height:1px;padding:0;border:0;opacity:.01;z-index:100000;font-size:16px;background:transparent;color:transparent;caret-color:transparent;";
  document.body.appendChild(input);

  let active = false;
  let previous = "";
  const keyInfo = ch => {
    if (ch === " ") return { key:" ", code:"Space", keyCode:32 };
    if (/^[a-z]$/i.test(ch)) return { key:ch.toUpperCase(), code:"Key"+ch.toUpperCase(), keyCode:ch.toUpperCase().charCodeAt(0) };
    if (/^[0-9]$/.test(ch)) return { key:ch, code:"Digit"+ch, keyCode:ch.charCodeAt(0) };
    return null;
  };
  function dispatch(type, info, charCode=0) {
    const ev = new KeyboardEvent(type, { key:info.key, code:info.code, bubbles:true, cancelable:true, composed:true });
    for (const [name,value] of Object.entries({keyCode:info.keyCode,which:info.keyCode,charCode})) {
      try { Object.defineProperty(ev,name,{get:()=>value}); } catch (_) {}
    }
    canvas.dispatchEvent(ev);
  }
  function sendCharacter(ch) {
    const info=keyInfo(ch); if(!info) return;
    dispatch("keydown",info,ch.charCodeAt(0));
    dispatch("keypress",info,ch.charCodeAt(0));
    dispatch("keyup",info,ch.charCodeAt(0));
  }
  function sendBackspace() {
    const info={key:"Backspace",code:"Backspace",keyCode:8};
    dispatch("keydown",info); dispatch("keyup",info);
  }
  function sendEnter() {
    const info={key:"Enter",code:"Enter",keyCode:13};
    dispatch("keydown",info); dispatch("keyup",info);
  }
  function nameArea(e) {
    const r=canvas.getBoundingClientRect(); if(!r.width||!r.height) return false;
    const x=(e.clientX-r.left)/r.width, y=(e.clientY-r.top)/r.height;
    return x>=.30 && x<=.84 && y>=.18 && y<=.52;
  }
  canvas.addEventListener("pointerdown",e=>{
    if(!nameArea(e)) return;
    active=true; previous=""; input.value="";
    try { input.focus({preventScroll:true}); } catch (_) { input.focus(); }
  },{passive:true});
  input.addEventListener("input",()=>{
    if(!active) return;
    const value=input.value;
    let common=0;
    while(common<previous.length && common<value.length && previous[common]===value[common]) common++;
    for(let i=previous.length;i>common;i--) sendBackspace();
    for(let i=common;i<value.length;i++) sendCharacter(value[i]);
    previous=value;
  });
  input.addEventListener("keydown",e=>{
    if(e.key==="Enter") { e.preventDefault(); sendEnter(); active=false; setTimeout(()=>input.blur(),100); }
    else if(e.key==="Escape") { active=false; input.blur(); }
  });
  document.addEventListener("pointerdown",e=>{
    if(active && e.target!==canvas && e.target!==input) { active=false; input.blur(); }
  },true);
})();
