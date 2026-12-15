const defaults = {
  enabled: true,
  mode: "balanced",
  weight: 450,
  replaceFonts: true,
  stroke: false,
  fontFaceAPI: true,
  variableFont: true,
  canvasPatch: true,
  fontSettingsAPI: false,
  fontFamily: "IBM Plex Sans JP",
  fontWeightAxis: 450,
  opticalSizing: true,
  fontStretch: 100,
  letterSpacing: 0,
  textShadowStrength: "light",
  gpuRasterization: true,
  excludeSites: [],
};

const FONT_TYPE_INFO = {
  "IBM Plex Sans JP": "同梱スタティック — weights 300 / 400 / 500 / 700（オフライン可）",
  "Noto Sans JP": "同梱スタティック — weights 400 / 500 / 700（オフライン可）",
  Inter: "同梱バリアブル — weights 100〜900 連続制御（欧文）",
  "BIZ UDPGothic": "同梱スタティック — weights 400 / 700（オフライン可）",
  Meiryo: "システムフォント — Web / 同梱ロード不要",
  "Yu Gothic UI": "システムフォント — Web / 同梱ロード不要",
};

const VARIABLE_FONTS = ["Inter"];

let settings = { ...defaults };
let currentHost = "";

const els = {
  enabledToggle: document.getElementById("enabledToggle"),
  excludedBanner: document.getElementById("excludedBanner"),
  fontFamilySelect: document.getElementById("fontFamilySelect"),
  fontTypeHint: document.getElementById("fontTypeHint"),
  modeBtns: document.querySelectorAll(".mode-btn"),
  weightSlider: document.getElementById("weightSlider"),
  weightValue: document.getElementById("weightValue"),
  replaceFonts: document.getElementById("replaceFonts"),
  strokeEnabled: document.getElementById("strokeEnabled"),
  fontFaceAPI: document.getElementById("fontFaceAPI"),
  variableFont: document.getElementById("variableFont"),
  canvasPatch: document.getElementById("canvasPatch"),
  fontSettingsAPI: document.getElementById("fontSettingsAPI"),
  fontWeightAxis: document.getElementById("fontWeightAxis"),
  fontWeightAxisValue: document.getElementById("fontWeightAxisValue"),
  opticalSizing: document.getElementById("opticalSizing"),
  fontStretch: document.getElementById("fontStretch"),
  fontStretchValue: document.getElementById("fontStretchValue"),
  letterSpacing: document.getElementById("letterSpacing"),
  letterSpacingValue: document.getElementById("letterSpacingValue"),
  textShadowStrength: document.getElementById("textShadowStrength"),
  gpuRasterization: document.getElementById("gpuRasterization"),
  excludeSiteBtn: document.getElementById("excludeSiteBtn"),
  excludeBtnText: document.getElementById("excludeBtnText"),
  openOptions: document.getElementById("openOptions"),
  varFontNote: document.getElementById("varFontNote"),
};

function load() {
  chrome.runtime.sendMessage({ action: "getSettings" }, (s) => {
    if (chrome.runtime.lastError) {
      render();
      return;
    }
    if (s) settings = { ...defaults, ...s };
    render();
  });
  chrome.runtime.sendMessage({ action: "getCurrentHost" }, (host) => {
    if (chrome.runtime.lastError) {
      currentHost = "";
      renderExcludeBtn();
      return;
    }
    currentHost = host || "";
    renderExcludeBtn();
  });
}

function updateFontTypeInfo() {
  const font = settings.fontFamily || "IBM Plex Sans JP";
  els.fontTypeHint.textContent = FONT_TYPE_INFO[font] || "";
  const isVariable = VARIABLE_FONTS.includes(font);
  if (els.varFontNote) {
    if (isVariable) {
      els.varFontNote.textContent =
        "バリアブルフォント対応 — wght / wdth / opsz 軸を連続制御できます";
      els.varFontNote.style.color = "#4f46e5";
    } else {
      els.varFontNote.textContent =
        "スタティック / システムフォント — 軸制御は無効、ウェイトは最寄りの同梱値にスナップ";
      els.varFontNote.style.color = "#64748b";
    }
  }
}

function render() {
  els.enabledToggle.checked = settings.enabled;
  els.fontFamilySelect.value = settings.fontFamily;
  els.weightSlider.value = settings.weight;
  els.weightValue.textContent = settings.weight;
  els.replaceFonts.checked = settings.replaceFonts;
  els.strokeEnabled.checked = settings.stroke;
  els.fontFaceAPI.checked = settings.fontFaceAPI;
  els.variableFont.checked = settings.variableFont;
  els.canvasPatch.checked = settings.canvasPatch;
  els.fontSettingsAPI.checked = settings.fontSettingsAPI;
  els.fontWeightAxis.value = settings.fontWeightAxis || 450;
  els.fontWeightAxisValue.textContent = settings.fontWeightAxis || 450;
  els.opticalSizing.checked = settings.opticalSizing;
  els.fontStretch.value = settings.fontStretch || 100;
  els.fontStretchValue.textContent = settings.fontStretch || 100;
  els.letterSpacing.value = settings.letterSpacing || 0;
  els.letterSpacingValue.textContent = (settings.letterSpacing || 0).toFixed(1);
  els.textShadowStrength.value = settings.textShadowStrength || "light";
  els.gpuRasterization.checked = settings.gpuRasterization;

  els.modeBtns.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.mode === settings.mode);
  });

  const excluded = isExcluded();
  els.excludedBanner.classList.toggle("hidden", !excluded);
  const disabled = !settings.enabled || excluded;
  document.querySelector(".container").style.opacity = disabled ? 0.45 : 1;

  updateFontTypeInfo();
}

function renderExcludeBtn() {
  const excluded = isExcluded();
  els.excludeBtnText.textContent = excluded
    ? "🔊 このサイトで有効にする"
    : "🔇 このサイトで無効にする";
}

function isExcluded() {
  return (settings.excludeSites || []).some(
    (p) =>
      p === currentHost ||
      (p.startsWith("*.") && currentHost.endsWith(p.slice(1)))
  );
}

function save() {
  chrome.runtime.sendMessage({ action: "setSettings", settings }, () => render());
}

els.enabledToggle.addEventListener("change", () => {
  settings.enabled = els.enabledToggle.checked;
  save();
});

els.fontFamilySelect.addEventListener("change", () => {
  settings.fontFamily = els.fontFamilySelect.value;
  save();
});

els.modeBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    settings.mode = btn.dataset.mode;
    save();
  });
});

els.weightSlider.addEventListener("input", () => {
  settings.weight = parseInt(els.weightSlider.value, 10);
  els.weightValue.textContent = settings.weight;
});
els.weightSlider.addEventListener("change", () => save());

els.replaceFonts.addEventListener("change", () => {
  settings.replaceFonts = els.replaceFonts.checked;
  save();
});

els.strokeEnabled.addEventListener("change", () => {
  settings.stroke = els.strokeEnabled.checked;
  save();
});

els.fontFaceAPI.addEventListener("change", () => {
  settings.fontFaceAPI = els.fontFaceAPI.checked;
  save();
});

els.variableFont.addEventListener("change", () => {
  settings.variableFont = els.variableFont.checked;
  save();
});

els.canvasPatch.addEventListener("change", () => {
  settings.canvasPatch = els.canvasPatch.checked;
  save();
});

els.fontSettingsAPI.addEventListener("change", () => {
  settings.fontSettingsAPI = els.fontSettingsAPI.checked;
  save();
});

els.fontWeightAxis.addEventListener("input", () => {
  settings.fontWeightAxis = parseInt(els.fontWeightAxis.value, 10);
  els.fontWeightAxisValue.textContent = settings.fontWeightAxis;
});
els.fontWeightAxis.addEventListener("change", () => save());

els.opticalSizing.addEventListener("change", () => {
  settings.opticalSizing = els.opticalSizing.checked;
  save();
});

els.fontStretch.addEventListener("input", () => {
  settings.fontStretch = parseInt(els.fontStretch.value, 10);
  els.fontStretchValue.textContent = settings.fontStretch;
});
els.fontStretch.addEventListener("change", () => save());

els.letterSpacing.addEventListener("input", () => {
  settings.letterSpacing = parseFloat(els.letterSpacing.value);
  els.letterSpacingValue.textContent = settings.letterSpacing.toFixed(1);
});
els.letterSpacing.addEventListener("change", () => save());

els.textShadowStrength.addEventListener("change", () => {
  settings.textShadowStrength = els.textShadowStrength.value;
  save();
});

els.gpuRasterization.addEventListener("change", () => {
  settings.gpuRasterization = els.gpuRasterization.checked;
  save();
});

els.excludeSiteBtn.addEventListener("click", () => {
  if (!currentHost) return;
  if (isExcluded()) {
    settings.excludeSites = settings.excludeSites.filter(
      (p) =>
        p !== currentHost &&
        !(p.startsWith("*.") && currentHost.endsWith(p.slice(1)))
    );
  } else {
    settings.excludeSites = [...(settings.excludeSites || []), currentHost];
  }
  save();
  renderExcludeBtn();
});

els.openOptions.addEventListener("click", () => {
  chrome.runtime.openOptionsPage();
});

load();
