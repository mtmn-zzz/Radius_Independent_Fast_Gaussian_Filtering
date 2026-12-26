(() => {
  "use strict";
  const root = document.getElementById("visual-comparison");
  if (!root) return;
  const $ = (selector, parent = root) => parent.querySelector(selector);
  const all = (selector, parent = root) => [...parent.querySelectorAll(selector)];
  const names = {
    apples: "Apples", denim: "Denim", pass: "Bigfoot Pass",
    steel: "Tears of Steel", sparks: "Sparks"
  };
  const groups = [["apples", "denim", "pass"], ["steel", "sparks"]];
  const methods = ["Mipmap", "Dual Filter", "Kawase", "GPU Pyramid", "Pyramid Gauss."];
  const base = "content/images/comparisons/";
  const gallery = $(".gallery"), dialog = $("dialog"), sync = $("#vc-link");
  const status = $("#vc-status"), retry = $(".retry");
  const selected = ["apples", "steel"];
  const splits = new Array(methods.length + 1).fill(50);
  let group = 0, sigma = 8, mode = "image", reference = "Input";
  let active = 0, lastMoved = 0, revision = 0, current = null;
  const scene = () => selected[group];
  const scale = () => group ? 16 : sigma;

  // Each sheet has two rows of native 640 × 360 tiles. Cache at most four
  // sheets in memory and fetch error maps only on demand.
  const cache = new Map();
  function loadSheet(id, columns) {
    if (cache.has(id)) return cache.get(id);
    const img = new Image();
    img.src = base + id + ".webp";
    const pending = img.decode().then(() => {
      if (img.naturalWidth !== columns * 640 || img.naturalHeight !== 720) {
        throw new Error("Unexpected dimensions for " + id);
      }
      return img;
    }).catch(error => {
      if (cache.get(id) === pending) cache.delete(id);
      throw error;
    });
    cache.set(id, pending);
    if (cache.size > 4) cache.delete(cache.keys().next().value);
    return pending;
  }
  function paint(canvas, img, index) {
    const columns = img.naturalWidth / 640;
    const x = index % columns * 640, y = Math.floor(index / columns) * 360;
    const context = canvas.getContext("2d", {alpha: false});
    context.drawImage(img, x, y, 640, 360, 0, 0, 640, 360);
  }
  function pairData(i) {
    // Filtered sheet order is input, exact Gaussian, ours, then five methods.
    if (!i) return current.mode === "image"
      ? [reference, "Ours", current.results, reference === "Input" ? 0 : 1, 2]
      : ["Input", "Ground Truth", current.results, 0, 1];
    // Each baseline has its own paired StreamGauss error in the row below.
    const k = i - 1;
    return current.mode === "image"
      ? [methods[k], "Ours", current.results, k + 3, 2]
      : [methods[k], "Ours", current.errors, k, k + methods.length];
  }
  function title(i) {
    const [left, right] = pairData(i);
    const suffix = current.mode === "error" && i ? " · Error maps" : "";
    return left + " vs. " + (right === "Ours" ? "StreamGauss" : right) + suffix;
  }

  // Only the clipping boundary moves. Neither image is resized during a drag.
  function place(pair) {
    if (!current) return;
    const n = splits[pair.index], stage = $(".stage", pair);
    const [left, right] = pairData(pair.index);
    pair.style.setProperty("--split", n + "%");
    stage.setAttribute("aria-valuenow", Math.round(n));
    stage.setAttribute("aria-valuetext", Math.round(n) + "% " + left + ", " +
      Math.round(100 - n) + "% " + (right === "Ours" ? "StreamGauss" : right));
    const width = pair.clientWidth;
    for (const [side, share] of [["left", n], ["right", 100 - n]]) {
      const label = $(".tag-" + side, pair);
      label.style.visibility = width * share / 100 < label.offsetWidth + 16 ? "hidden" : "visible";
    }
  }
  const resize = new ResizeObserver(entries => entries.forEach(entry => place(entry.target)));
  function move(i, value) {
    lastMoved = i;
    splits[i] = Math.max(0, Math.min(100, value));
    if (sync.checked) splits.fill(splits[i]);
    if (sync.checked) pairs.forEach(place);
    else place(pairs[i]);
    if (dialog.open) place(large);
  }
  function attachSlider(pair) {
    const stage = $(".stage", pair);
    let drag = null;
    function point(x) {
      const bounds = stage.getBoundingClientRect();
      const n = (x - bounds.left) / bounds.width * 100;
      move(pair.index, n < 1 ? 0 : n > 99 ? 100 : n);
    }
    stage.addEventListener("pointerdown", event => {
      if (event.button !== 0 || !event.isPrimary || drag) return;
      stage.setPointerCapture(event.pointerId);
      drag = {id: event.pointerId, x: event.clientX, y: event.clientY, started: event.pointerType !== "touch"};
      if (drag.started) {
        event.preventDefault();
        stage.focus({preventScroll: true});
        stage.classList.add("moving");
        point(event.clientX);
      }
    });
    stage.addEventListener("pointermove", event => {
      if (drag?.id !== event.pointerId) return;
      if (!drag.started) {
        // Leave vertical touch gestures to page scrolling.
        const dx = Math.abs(event.clientX - drag.x);
        if (dx < 4 || dx < Math.abs(event.clientY - drag.y)) return;
        drag.started = true;
        stage.classList.add("moving");
      }
      point(event.clientX);
    });
    function end(event) {
      if (drag?.id !== event.pointerId) return;
      if (event.type === "pointerup" && (drag.started || Math.abs(event.clientY - drag.y) < 5)) {
        point(event.clientX);
      }
      drag = null;
      stage.classList.remove("moving");
    }
    for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) stage.addEventListener(type, end);
    stage.addEventListener("dblclick", () => move(pair.index, 50));
    stage.addEventListener("keydown", event => {
      const p = splits[pair.index], d = event.shiftKey ? 10 : 1;
      const next = {
        ArrowLeft: p - d, ArrowRight: p + d, ArrowDown: p - d, ArrowUp: p + d,
        Home: 0, End: 100, PageDown: p - 10, PageUp: p + 10, " ": 50
      }[event.key];
      if (typeof next === "number") {
        event.preventDefault();
        move(pair.index, next);
      }
    });
    resize.observe(pair);
  }
  function makePair(i, expanded = false) {
    const pair = $("#vc-comparison").content.firstElementChild.cloneNode(true);
    pair.index = i;
    const open = $(".open", pair);
    if (expanded) open.remove();
    else open.addEventListener("click", () => showDetail(i));
    attachSlider(pair);
    return pair;
  }
  const pairs = splits.map((value, i) => makePair(i));
  gallery.append(...pairs);
  const large = makePair(0, true);
  $(".detail-body").append(large);

  function renderPair(pair) {
    const i = pair.index;
    const [a, b, image, left, right] = pairData(i);
    paint($(".left canvas", pair), image, left);
    paint($(".right canvas", pair), image, right);
    const stage = $(".stage", pair);
    stage.setAttribute("aria-label", title(i) + " · " + current.caption);
    const label = $(".tag-left", pair);
    const canSelect = i === 0 && current.mode === "image";
    label.classList.toggle("selectable", canSelect);
    label.textContent = a;
    if (canSelect) {
      label.insertAdjacentHTML("beforeend",
        '<svg aria-hidden="true"><use href="#vc-down"/></svg>' +
        '<select aria-label="Left image for the reference comparison"><option>Input</option><option>Ground Truth</option></select>');
      const select = $("select", label);
      select.value = reference;
      select.addEventListener("change", () => {
        reference = select.value;
        renderPair(pairs[0]);
        if (dialog.open) renderDetail();
        $("select", label).focus({preventScroll: true});
      });
    }
    $(".tag-right", pair).textContent = b;
    const open = $(".open", pair);
    if (open) open.setAttribute("aria-label", "Enlarge " + title(i));
    pair.dataset.painted = "true";
    place(pair);
  }
  function renderDetail() {
    large.index = active;
    renderPair(large);
    $("#vc-count").textContent = (active + 1) + " / " + pairs.length;
    $("#vc-detail-name").textContent = current.name + " · " + title(active);
    $(".zoom .error-note:not(.unavailable)").hidden = current.mode !== "error" || active === 0;
  }
  function showDetail(i) {
    if (!current) return;
    active = (i + pairs.length) % pairs.length;
    if (!dialog.open) dialog.showModal();
    renderDetail();
  }
  function controls() {
    all(".scene").forEach(b => b.setAttribute("aria-pressed", scene() === b.dataset.id));
    all("[data-view]").forEach(b => b.setAttribute("aria-pressed", b.dataset.view === mode));
    all("[data-scale]").forEach(b => b.setAttribute("aria-pressed", +b.dataset.scale === sigma));
    $(".sg-review > .error-note").hidden = mode !== "error";
    $("header p").textContent = mode === "image"
      ? "Drag the white divider to compare each method on the left with StreamGauss on the right."
      : "Drag the white divider to compare errors. The first panel shows the input and the exact Gaussian.";
  }
  function setBusy(busy) {
    for (const node of [gallery, dialog]) node.setAttribute("aria-busy", busy);
    gallery.inert = busy;
    $(".detail-body").inert = busy;
  }
  async function refresh() {
    const version = ++revision;
    const id = scene() + "-" + scale();
    controls();
    setBusy(true);
    status.className = "sr";
    status.textContent = "Loading comparisons";
    retry.hidden = true;
    $(".zoom .unavailable").hidden = true;
    gallery.classList.remove("failed");
    dialog.classList.remove("failed");
    try {
      const [results, errors] = await Promise.all([
        loadSheet(id, 4),
        mode === "error" ? loadSheet(id + "-errors", 5) : null
      ]);
      // Never apply an old response after switching scenes, modes or sigma.
      if (version !== revision) return;
      current = {mode, results, errors, name: names[scene()], caption: names[scene()] + " · σ = " + scale()};
      pairs.forEach(renderPair);
      if (dialog.open) renderDetail();
      status.textContent = current.caption + (mode === "image" ? ", filtered images" : ", error maps");
    } catch (error) {
      if (version !== revision) return;
      const message = "Could not load " + names[scene()] + " at σ = " + scale() + ".";
      // A previous scene must never appear under the new scene's label.
      gallery.classList.add("failed");
      dialog.classList.add("failed");
      status.className = "unavailable";
      status.textContent = message;
      $(".zoom .unavailable").textContent = message;
      $(".zoom .unavailable").hidden = false;
      retry.hidden = false;
      console.error(error);
    } finally {
      if (version === revision) setBusy(false);
    }
  }
  function setGroup() {
    const scenes = $("#vc-scenes");
    scenes.replaceChildren();
    scenes.classList.toggle("video", group === 1);
    for (const id of groups[group]) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "scene";
      button.dataset.id = id;
      const img = new Image();
      img.alt = "";
      img.src = base + id + "-thumb.webp";
      img.onerror = () => img.remove();
      const label = document.createElement("span");
      label.textContent = names[id];
      button.append(img, label);
      button.addEventListener("click", () => { selected[group] = id; refresh(); });
      scenes.append(button);
    }
    $("#vc-category use").setAttribute("href", group ? "#vc-photo" : "#vc-film");
    $("#vc-category span").textContent = group ? "Still images" : "Video frames";
    for (const slot of all(".sigma")) {
      slot.replaceChildren();
      if (group) {
        const badge = document.createElement("span");
        badge.className = "only-sigma";
        badge.textContent = "σ = 16";
        slot.append(badge);
      } else {
        for (const value of [8, 128]) {
          const button = document.createElement("button");
          button.type = "button";
          button.dataset.scale = value;
          button.textContent = "σ = " + value;
          button.addEventListener("click", () => { sigma = value; refresh(); });
          slot.append(button);
        }
      }
    }
    refresh();
  }
  $("#vc-category").addEventListener("click", () => { group = 1 - group; setGroup(); });
  all("[data-view]").forEach(b => b.addEventListener("click", () => { mode = b.dataset.view; refresh(); }));
  sync.addEventListener("change", () => { if (sync.checked) move(lastMoved, splits[lastMoved]); });
  $("#vc-resetBtn").addEventListener("click", () => { splits.fill(50); pairs.forEach(place); });
  $("#vc-prev").addEventListener("click", () => showDetail(active - 1));
  $("#vc-nextBtn").addEventListener("click", () => showDetail(active + 1));
  $("#vc-close").addEventListener("click", () => dialog.close());
  retry.addEventListener("click", refresh);
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener("keydown", event => {
    if (event.target.matches("select,[role=slider]")) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      showDetail(active + (event.key === "ArrowLeft" ? -1 : 1));
    }
  });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect();
        setGroup();
      }
    }, {rootMargin: "750px 0px"});
    observer.observe(root);
  } else {
    setGroup();
  }
})();
