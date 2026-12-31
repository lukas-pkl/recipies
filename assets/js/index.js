// Search and tag filters. The state lives in the address, so Back returns to the same list
// and tags on a recipe page can link here (for example ?region=Italy).
(function () {
  const list = document.getElementById("recipes");
  if (!list) return;
  const search = document.getElementById("search");
  const filters = document.getElementById("filters");
  const clear = document.getElementById("clear");
  const chips = [...document.querySelectorAll(".chip")];

  // Drop accents, so "saltibarsciai" finds "Šaltibarščiai".
  const plain = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

  const items = [...list.children].map((el) => ({
    el,
    title: plain(el.dataset.title),
    text: plain(el.dataset.title + " " + el.querySelector(".recipes__tags").textContent),
  }));
  // Jekyll sorts Š after Z; put accented titles where a reader expects them.
  items.sort((a, b) => a.title.localeCompare(b.title)).forEach((i) => list.append(i.el));

  function matches(el, group, value) {
    if (group !== "time") return el.dataset[group].split("|").includes(value);
    const minutes = Number(el.dataset.minutes);
    if (!minutes) return false;
    return value === "more" ? minutes > 120 : minutes <= Number(value);
  }

  function update() {
    const words = plain(search.value).split(/\s+/).filter(Boolean);
    const params = new URLSearchParams();
    if (search.value.trim()) params.set("q", search.value.trim());
    const picked = {};
    chips.filter((c) => c.getAttribute("aria-pressed") === "true").forEach((c) => {
      const { group, value } = c.dataset;
      (picked[group] ||= []).push(value);
      params.append(group, value);
    });

    let shown = 0;
    items.forEach(({ el, text }) => {
      // Any choice within a group, and every group.
      const show = words.every((w) => text.includes(w)) &&
        Object.entries(picked).every(([g, values]) => values.some((v) => matches(el, g, v)));
      el.hidden = !show;
      if (show) shown++;
    });

    const active = Object.values(picked).flat().length;
    document.getElementById("count").textContent =
      shown === 0 ? "No matching recipes" : shown === 1 ? "1 recipe" : shown + " recipes";
    document.getElementById("active").textContent = active ? "(" + active + ")" : "";
    clear.hidden = !params.size;
    history.replaceState(null, "", params.size ? "?" + params : location.pathname);
  }

  const start = new URLSearchParams(location.search);
  search.value = start.get("q") || "";
  chips.forEach((c) => {
    c.setAttribute("aria-pressed", start.getAll(c.dataset.group).includes(c.dataset.value));
    c.addEventListener("click", () => {
      c.setAttribute("aria-pressed", c.getAttribute("aria-pressed") !== "true");
      update();
    });
  });
  search.addEventListener("input", update);
  clear.addEventListener("click", () => {
    search.value = "";
    chips.forEach((c) => c.setAttribute("aria-pressed", "false"));
    update();
    search.focus({ preventScroll: true });
  });

  // Filters are a sidebar on wide screens (always open) and a drop-down on phones.
  const wide = matchMedia("(min-width: 56em)");
  const layout = () => { filters.open = wide.matches; };
  wide.addEventListener("change", layout);
  layout();
  update();
})();
