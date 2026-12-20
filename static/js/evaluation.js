(() => {
  "use strict";
  const scales = [8, 16, 32, 64, 128];
  const runtimeAxis = "Runtime (ms) · log scale";
  // Pairs are runtime (ms) and PSNR (dB) at each standard deviation.
  const rows = [
    ["Standard Gauss.",       [104, Infinity, 746, Infinity, 12000, Infinity, 260000, Infinity, 2100000, Infinity]],
    ["FFT Gauss.",            [1.71, 81.39, 2.68, 81.89, 3.35, 82.46, 5.06, 83.10, 9.24, 83.82]],
    ["Separable Gauss.",      [0.235, 68.43, 0.359, 66.88, 0.641, 66.15, 1.20, 66.12, 2.34, 66.07]],
    ["Bilinear Gauss.",       [0.788, 68.40, 1.52, 66.79, 3.06, 65.96, 6.44, 65.78, 12.9, 65.48]],
    ["Repeated Box",          [0.673, 57.70, 0.673, 55.12, 0.672, 52.99, 0.672, 51.77, 0.672, 51.79]],
    ["SAT Box",               [0.712, 40.57, 0.754, 38.38, 0.754, 36.83, 0.769, 36.07, 0.764, 36.04]],
    ["Extended Box",          [1.36, 62.82, 1.36, 61.53, 1.36, 60.72, 1.36, 60.04, 1.35, 58.95]],
    ["Running Sums",          [0.557, 64.60, 0.578, 60.79, 0.562, 62.25, 0.545, 61.04, 0.543, 60.15]],
    ["Deriche",               [7.04, 80.60, 6.36, 80.98, 8.14, 81.48, 10.8, 82.00, 12.6, 82.60]],
    ["Recursive Gauss.",      [1.02, 63.94, 1.03, 62.75, 1.03, 61.96, 1.03, 61.29, 1.03, 59.29]],
    ["Sliding DCT",           [0.805, 79.48, 0.843, 79.92, 0.927, 80.92, 1.04, 80.14, 1.46, 79.97]],
    ["Sparse Filter",         [0.672, 57.15, 1.02, 59.23, 1.25, 60.21, 1.35, 55.50, 1.91, 55.68]],
    ["Integral Rect.",        [5.12, 61.79, 6.51, 62.29, 8.49, 63.29, 11.0, 62.90, 15.2, 62.87]],
    ["Mipmap",                [0.148, 32.17, 0.149, 31.30, 0.151, 31.21, 0.154, 29.61, 0.154, 31.87]],
    ["Bicubic Mip.",          [0.281, 37.92, 0.283, 36.81, 0.285, 36.30, 0.288, 36.17, 0.291, 35.91]],
    ["Kawase",                [0.654, 53.66, 1.09, 57.80, 1.64, 60.66, 2.72, 64.01, 4.63, 66.65]],
    ["Dual Filter",           [0.222, 59.36, 0.229, 58.48, 0.235, 57.63, 0.241, 57.10, 0.241, 49.81]],
    ["Bloom Chain",           [0.267, 61.96, 0.277, 60.76, 0.282, 59.83, 0.289, 58.83, 0.288, 53.42]],
    ["GPU Pyramid",           [0.391, 78.06, 0.242, 77.00, 0.206, 76.30, 0.201, 75.96, 0.207, 75.80]],
    ["Repeated Shrink",       [0.289, 66.06, 0.289, 64.19, 0.292, 63.28, 0.297, 63.01, 0.303, 63.01]],
    ["Conv. Pyramid",         [0.877, 53.82, 0.889, 54.67, 0.893, 51.38, 0.891, 50.76, null, null]],
    ["Pyramid Gauss.",        [0.407, 79.04, 0.229, 79.37, 0.187, 79.86, 0.178, 80.11, 0.181, 80.62]],
    ["StreamGauss",           [0.133, 81.38, 0.116, 81.87, 0.118, 82.45, 0.119, 83.09, 0.122, 83.80]]
  ];
  const highlight = {
    StreamGauss: "#0962dd",
    "FFT Gauss.": "#59657a",
    Mipmap: "#af6816",
    "Pyramid Gauss.": "#078174",
    Deriche: "#b44852",
    "Sliding DCT": "#7950b1"
  };
  const otherColors = ["#7855a8", "#a83a78", "#297d91", "#8b5e4a", "#62732f", "#9c5459", "#5f7288"];
  const methods = rows.map(([name, values], index) => ({
    name, color: highlight[name] || otherColors[index % otherColors.length],
    samples: scales.map((sigma, i) => ({sigma, time: values[2*i], psnr: values[2*i+1]}))
  }));
  const keyMethods = ["StreamGauss", "FFT Gauss.", "Mipmap", "Pyramid Gauss.", "Deriche", "Sliding DCT"];
  const oursName = "StreamGauss";
  const displayName = name => name === oursName ? "StreamGauss (Ours)" : name;
  const visible = new Set(keyMethods);
  let selectedSigma = 64;
  let relativePsnr = true;
  const byId = id => document.getElementById(id);
  const plot = {left: 66, right: 555, top: 18, bottom: 296};
  const x = fraction => plot.left + fraction * (plot.right - plot.left);
  const y = fraction => plot.bottom - fraction * (plot.bottom - plot.top);

  function svg(name, attrs, text) {
    const el = document.createElementNS("http://www.w3.org/2000/svg", name);
    for (const [key,value] of Object.entries(attrs)) el.setAttribute(key, value);
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function logScale(values) {
    const start = Math.floor(Math.log10(Math.min(...values)));
    const end = Math.max(start + 1, Math.ceil(Math.log10(Math.max(...values))));
    return {
      fraction: value => (Math.log10(value) - start) / (end - start),
      ticks: Array.from({length: end - start + 1}, (_, i) => 10 ** (start + i))
    };
  }

  function tickText(value) {
    return value >= 1000 ? "10^" + Math.round(Math.log10(value)) : String(value);
  }

  function drawAxes(chart, xTicks, yTicks, xLabel, yLabel, activeSigma) {
    chart.replaceChildren();
    if (activeSigma !== undefined) {
      const center = x(scales.indexOf(activeSigma) / 4);
      const left = Math.max(plot.left, center - 11);
      const right = Math.min(plot.right, center + 11);
      chart.append(svg("rect", {x:left,y:plot.top,width:right-left,height:plot.bottom-plot.top,class:"sigma-band"}));
    }
    for (const [f, label] of xTicks) {
      chart.append(svg("line", {x1:x(f), y1:plot.top, x2:x(f), y2:plot.bottom, class:"grid"}),
        svg("text", {x:x(f), y:plot.bottom+20, class:label===activeSigma?"tick sigma-tick":"tick", "text-anchor":"middle"}, label));
    }
    for (const [f, label] of yTicks) {
      chart.append(svg("line", {x1:plot.left, y1:y(f), x2:plot.right, y2:y(f), class:"grid"}),
        svg("text", {x:plot.left-8, y:y(f)+4, class:"tick", "text-anchor":"end"}, label));
    }
    chart.append(svg("path", {d:"M"+plot.left+" "+plot.top+"V"+plot.bottom+"H"+plot.right, class:"axis", fill:"none"}),
      svg("text", {x:x(.5), y:338, class:"axis-label", "text-anchor":"middle"}, xLabel),
      svg("text", {transform:"translate(17 "+y(.5)+") rotate(-90)", class:"axis-label", "text-anchor":"middle"}, yLabel));
  }

  function showPointTooltip(chart, marker, heading, lines) {
    const wrap = chart.parentElement;
    const tooltip = chart.nextElementSibling;
    const title = document.createElement("strong");
    title.textContent = heading;
    tooltip.replaceChildren(title, ...lines.map(line => {
      const detail = document.createElement("span");
      detail.textContent = line;
      return detail;
    }));
    tooltip.hidden = false;
    const bounds = wrap.getBoundingClientRect();
    const point = marker.getBoundingClientRect();
    const gap = 8;
    const right = point.right - bounds.left + gap;
    const left = point.left - bounds.left - tooltip.offsetWidth - gap;
    const preferredX = right + tooltip.offsetWidth <= bounds.width ? right : left;
    const top = point.top - bounds.top - tooltip.offsetHeight - gap;
    const below = point.bottom - bounds.top + gap;
    const preferredY = top >= 0 ? top : below;
    tooltip.style.left = Math.max(0, Math.min(bounds.width - tooltip.offsetWidth, preferredX)) + "px";
    tooltip.style.top = Math.max(0, Math.min(bounds.height - tooltip.offsetHeight, preferredY)) + "px";
  }

  function addPoint(chart, pointX, pointY, method, sample, gap, chooseSigma = false) {
    const isOurs = method.name === oursName;
    const quality = Number.isFinite(sample.psnr) ? sample.psnr.toFixed(2) + " dB" : "∞";
    const gapText = gap === undefined ? "" : " · Gap to FFT " + gap.toFixed(2) + " dB";
    const runtime = "Runtime " + sample.time + " ms";
    const info = method.name + " · σ = " + sample.sigma + " · " + runtime + " · PSNR " + quality + gapText;
    const selected = chooseSigma && sample.sigma === selectedSigma;
    const radius = (isOurs?7:4.5)+(selected?1.25:0);
    if (isOurs) chart.append(svg("circle", {cx:pointX, cy:pointY, r:radius+3, fill:"#cfe3ff", "pointer-events":"none", "aria-hidden":"true"}));
    const marker = svg("circle", {cx:pointX, cy:pointY, r:radius, fill:method.color, stroke:"#fff",
      "stroke-width":isOurs?2:1.25, class:"point", tabindex:0, role:chooseSigma?"button":"img", "aria-label":info});
    if (chooseSigma) marker.setAttribute("aria-pressed", String(selected));
    const details = ["σ = " + sample.sigma + " px", runtime, "PSNR " + quality];
    if (gap !== undefined) details.push("Gap to FFT " + gap.toFixed(2) + " dB");
    const show = () => showPointTooltip(chart, marker, displayName(method.name), details);
    const hide = () => { chart.nextElementSibling.hidden = true; };
    for (const action of ["pointerenter","focus"]) marker.addEventListener(action, show);
    marker.addEventListener("pointerleave", () => { if (document.activeElement !== marker) hide(); });
    marker.addEventListener("blur", () => { if (!marker.matches(":hover")) hide(); });
    marker.addEventListener("click", () => {
      if (chooseSigma) selectSigma(sample.sigma);
      else show();
    });
    if (chooseSigma) marker.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        selectSigma(sample.sigma);
        document.querySelector('#sigma-controls [aria-pressed="true"]').focus();
      }
    });
    chart.append(marker);
  }

  function labelOurs(chart, pointX, pointY, alignRight = false) {
    chart.append(svg("text", {
      x:alignRight?pointX-9:pointX+12, y:pointY-13, class:"ours-label",
      "text-anchor":alignRight?"end":"start", "aria-hidden":"true"
    }, displayName(oursName)));
  }

  function drawLegend(el, names) {
    el.replaceChildren();
    for (const method of methods.filter(item => names.includes(item.name))) {
      const item = document.createElement("span");
      if (method.name === oursName) item.className = "ours";
      const dot = document.createElement("i");
      dot.className = "swatch";
      dot.style.backgroundColor = method.color;
      item.append(dot, displayName(method.name));
      el.append(item);
    }
  }

  function renderRuntime() {
    const chart = byId("runtime-chart");
    const selected = methods.filter(method => visible.has(method.name));
    chart.nextElementSibling.hidden = true;
    if (!selected.length) {
      chart.replaceChildren(svg("text", {x:290,y:175,class:"axis-label","text-anchor":"middle"}, "Choose at least one method."));
      return;
    }
    const scale = logScale(selected.flatMap(method => method.samples.map(sample => sample.time).filter(Number.isFinite)));
    drawAxes(chart, scales.map((sigma,i) => [i/4,sigma]), scale.ticks.map(t => [scale.fraction(t),tickText(t)]),
      "Gaussian standard deviation σ (px)", runtimeAxis, selectedSigma);
    for (const method of selected) {
      const points = method.samples.flatMap((sample,i) => Number.isFinite(sample.time) ? [[x(i/4),y(scale.fraction(sample.time)),sample]] : []);
      const isOurs = method.name === oursName;
      chart.append(svg("polyline", {points:points.map(([a,b]) => a+","+b).join(" "), fill:"none",
        stroke:method.color, "stroke-width":isOurs?4:1.6,
        "stroke-opacity":isOurs?1:.68}));
      for (const [a,b,sample] of points) addPoint(chart,a,b,method,sample,undefined,true);
      if (isOurs) labelOurs(chart, ...points.at(-1).slice(0,2), true);
    }
  }

  function renderScatter() {
    const chart = byId("scatter-chart");
    chart.nextElementSibling.hidden = true;
    const index = scales.indexOf(selectedSigma);
    const fft = methods.find(method => method.name === "FFT Gauss.").samples[index];
    const ours = methods.find(method => method.name === "StreamGauss").samples[index];
    const gap = sample => Number((fft.psnr - sample.psnr).toFixed(2));
    byId("takeaway").textContent =
      "At σ = " + selectedSigma + ", StreamGauss is " + (fft.time/ours.time).toFixed(1) +
      "× as fast as FFT Gauss. with a " + gap(ours).toFixed(2) + " dB PSNR gap.";
    const points = methods.filter(method => visible.has(method.name))
      .map(method => [method,method.samples[index]])
      .filter(([,sample]) => Number.isFinite(sample.time) && Number.isFinite(sample.psnr));
    byId("scatter-hint").hidden = !points.length;
    if (!points.length) {
      chart.replaceChildren(svg("text", {x:290,y:175,class:"axis-label","text-anchor":"middle"}, "No finite PSNR values for these methods."));
      return;
    }
    const scale = logScale(points.map(([,sample]) => sample.time));
    const quality = relativePsnr
      ? value => Math.log1p(value / .01) / Math.log1p(60 / .01)
      : value => (value - 20) / 70;
    const ticks = relativePsnr ? [0,.01,.1,1,10,60] : [20,30,40,50,60,70,80,90];
    drawAxes(chart, scale.ticks.map(t => [scale.fraction(t),tickText(t)]), ticks.map(t => [quality(t),t]),
      runtimeAxis, relativePsnr ? "PSNR gap to FFT (dB)" : "PSNR (dB)");
    for (const [method,sample] of points) {
      const pointX = x(scale.fraction(sample.time));
      const pointY = y(quality(relativePsnr?gap(sample):sample.psnr));
      addPoint(chart,pointX,pointY,method,sample,gap(sample));
      if (method.name === oursName) labelOurs(chart,pointX,pointY);
    }
    byId("scatter-hint").textContent = relativePsnr
      ? "Lower runtime and smaller PSNR gaps are preferable."
      : "Lower runtime and higher PSNR are preferable.";
  }

  const options = new Map();
  for (const method of methods) {
    const label = document.createElement("label");
    const input = document.createElement("input");
    input.type = "checkbox";
    input.checked = visible.has(method.name);
    input.addEventListener("change", () => {
      if (input.checked) visible.add(method.name);
      else visible.delete(method.name);
      renderMethods();
    });
    options.set(method.name, input);
    label.className = "method-option";
    label.append(input, method.name);
    byId("runtime-choices").append(label);
  }
  function renderMethods() {
    byId("runtime-default").setAttribute("aria-pressed", String(visible.size === keyMethods.length && keyMethods.every(name => visible.has(name))));
    byId("runtime-all").setAttribute("aria-pressed", String(visible.size === methods.length));
    drawLegend(byId("evaluation-legend"), [...visible]);
    renderScatter();
    renderRuntime();
  }
  function selectMethods(names) {
    visible.clear();
    for (const name of names) visible.add(name);
    for (const [name,input] of options) input.checked = visible.has(name);
    renderMethods();
  }
  byId("runtime-default").addEventListener("click", () => selectMethods(keyMethods));
  byId("runtime-all").addEventListener("click", () => selectMethods(methods.map(item => item.name)));
  function selectSigma(sigma) {
    selectedSigma = sigma;
    for (const button of byId("sigma-controls").children) {
      button.setAttribute("aria-pressed", String(Number(button.dataset.sigma) === sigma));
    }
    renderScatter();
    renderRuntime();
  }
  for (const sigma of scales) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.sigma = sigma;
    button.textContent = "σ = " + sigma;
    button.setAttribute("aria-pressed", String(sigma === selectedSigma));
    button.addEventListener("click", () => selectSigma(sigma));
    byId("sigma-controls").append(button);
  }
  function setPsnrMode(relative) {
    relativePsnr = relative;
    byId("relative-psnr").setAttribute("aria-pressed", String(relative));
    byId("absolute-psnr").setAttribute("aria-pressed", String(!relative));
    renderScatter();
  }
  byId("relative-psnr").addEventListener("click", () => setPsnrMode(true));
  byId("absolute-psnr").addEventListener("click", () => setPsnrMode(false));
  renderMethods();
})();
