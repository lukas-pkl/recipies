// Tick-off ingredients and steps, and "keep screen on".
(function () {
  const body = document.getElementById("recipe-body");
  const tools = document.getElementById("tools");
  const clear = document.getElementById("clear");
  const key = "ticks:" + location.pathname;
  const boxes = [];

  let saved = [];
  try { saved = JSON.parse(localStorage.getItem(key)) || []; } catch (e) {}

  // The first two sections are Ingredients and Instructions, in any language. Notes stay plain.
  let section = 0;
  for (const el of body.children) {
    if (el.tagName === "H2") section++;
    if ((section !== 1 && section !== 2) || !/^[UO]L$/.test(el.tagName)) continue;
    el.classList.add("ticks");
    el.setAttribute("role", "list");
    if (el.tagName === "OL") el.style.counterReset = "step " + (el.start - 1);
    for (const li of el.children) {
      const box = document.createElement("input");
      box.type = "checkbox";
      // The text is part of the id, so editing a recipe never leaves a tick on the wrong line.
      box.value = boxes.length + ":" + li.textContent.trim();
      box.checked = saved.includes(box.value);
      const text = document.createElement("span");
      text.className = "ticks__text";
      text.append(...li.childNodes);
      const label = document.createElement("label");
      label.append(box, text);
      li.append(label);
      boxes.push(box);
    }
  }

  function save() {
    const ticked = boxes.filter((b) => b.checked).map((b) => b.value);
    clear.disabled = !ticked.length;
    try {
      if (ticked.length) localStorage.setItem(key, JSON.stringify(ticked));
      else localStorage.removeItem(key);
    } catch (e) {}
  }
  body.addEventListener("change", save);
  clear.addEventListener("click", () => {
    boxes.forEach((b) => { b.checked = false; });
    save();
  });
  save();
  tools.hidden = false;

  if (!("wakeLock" in navigator)) return;
  const screen = document.getElementById("screen");
  const toggle = screen.querySelector("input");
  let lock = null;
  async function sync() {
    if (toggle.checked && document.visibilityState === "visible") {
      try {
        const next = await navigator.wakeLock.request("screen");
        if (toggle.checked && !lock) lock = next;
        else next.release();
      } catch (e) {
        toggle.checked = false; // refused, for example by battery saver
      }
    } else if (lock) {
      lock.release();
      lock = null;
    }
  }
  toggle.checked = false;
  toggle.addEventListener("change", sync);
  // The browser drops the lock when you leave the page; take it again on return.
  document.addEventListener("visibilitychange", sync);
  screen.hidden = false;
})();
