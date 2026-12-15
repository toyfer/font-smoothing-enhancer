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

const FONT_DESCRIPTIONS = {
  "IBM Plex Sans JP":
    "IBM が設計したオープンソースの日本語サンセリフ。拡張に woff2 を同梱（日本語 300/400/500/700 + Latin）。Google Fonts CDN 不要でオフラインでも動作します。ウェイトは最寄りの同梱値にスナップされます。",
  "Noto Sans JP":
    "Google の日本語サンセリフを拡張に同梱（日本語/Latin の 400/500/700）。CDN 非依存。連続バリアブルではなく、利用可能なウェイトへスナップします。",
  Inter:
    "画面表示向け欧文サンセリフのバリアブル版を同梱（latin / latin-ext、wght 100–900）。日本語は含まないため、日本語サイトでは他書体と併用してください。",
  "BIZ UDPGothic":
    "モリサワ系 UD ゴシックを同梱（400/700）。読みやすさ重視。CDN 非依存です。",
  Meiryo:
    "Windows 標準の日本語フォント。システムに入っているため同梱不要です。",
  "Yu Gothic UI":
    "Windows 10 以降の UI 向け游ゴシック。システムフォントのため同梱不要です。",
};

let settings = { ...defaults };

const els = {
  modeRadios: document.querySelectorAll('input[name="mode"]'),
  fontFamilySelect: document.getElementById("fontFamilySelect"),
  fontTypeHint: document.getElementById("fontTypeHint"),
  fontInfoCard: document.getElementById("fontInfoCard"),
  weightSlider: document.getElementById("weightSlider"),
  weightDisplay: document.getElementById("weightDisplay"),
  replaceFonts: document.getElementById("replaceFonts"),
  strokeEnabled: document.getElementById("strokeEnabled"),
  fontFaceAPI: document.getElementById("fontFaceAPI"),
  variableFont: document.getElementById("variableFont"),
  canvasPatch: document.getElementById("canvasPatch"),
  fontSettingsAPI: document.getElementById("fontSettingsAPI"),
  fontWeightAxis: document.getElementById("fontWeightAxis"),
  fontWeightAxisDisplay: document.getElementById("fontWeightAxisDisplay"),
  opticalSizing: document.getElementById("opticalSizing"),
  fontStretch: document.getElementById("fontStretch"),
  fontStretchDisplay: document.getElementById("fontStretchDisplay"),
  letterSpacing: document.getElementById("letterSpacing"),
  letterSpacingDisplay: document.getElementById("letterSpacingDisplay"),
  textShadowStrength: document.getElementById("textShadowStrength"),
  gpuRasterization: document.getElementById("gpuRasterization"),
  excludeInput: document.getElementById("excludeInput"),
  addExcludeBtn: document.getElementById("addExcludeBtn"),
  excludeList: document.getElementById("excludeList"),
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
}

function save() {
  chrome.runtime.sendMessage({ action: "setSettings", settings });
}

function updateFontInfo() {
  const font = settings.fontFamily || "IBM Plex Sans JP";
  els.fontTypeHint.textContent = FONT_TYPE_INFO[font] || "";

  if (els.fontInfoCard) {
    els.fontInfoCard.innerHTML = `<strong>${font} について</strong><p>${
      FONT_DESCRIPTIONS[font] || ""
    }</p>`;
  }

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
  els.modeRadios.forEach((r) => {
    r.checked = r.value === settings.mode;
  });

  els.fontFamilySelect.value = settings.fontFamily;
  els.weightSlider.value = settings.weight;
  els.weightDisplay.textContent = settings.weight;

  els.replaceFonts.checked = settings.replaceFonts;
  els.strokeEnabled.checked = settings.stroke;
  els.fontFaceAPI.checked = settings.fontFaceAPI;
  els.variableFont.checked = settings.variableFont;
  els.canvasPatch.checked = settings.canvasPatch;
  els.fontSettingsAPI.checked = settings.fontSettingsAPI;
  els.fontWeightAxis.value = settings.fontWeightAxis || 450;
  els.fontWeightAxisDisplay.textContent = settings.fontWeightAxis || 450;
  els.opticalSizing.checked = settings.opticalSizing;
  els.fontStretch.value = settings.fontStretch || 100;
  els.fontStretchDisplay.textContent = settings.fontStretch || 100;
  els.letterSpacing.value = settings.letterSpacing || 0;
  els.letterSpacingDisplay.textContent = (settings.letterSpacing || 0).toFixed(1);
  els.textShadowStrength.value = settings.textShadowStrength || "light";
  els.gpuRasterization.checked = settings.gpuRasterization;

  updateFontInfo();
  renderExcludeList();
}

function renderExcludeList() {
  els.excludeList.innerHTML = "";
  (settings.excludeSites || []).forEach((site) => {
    const li = document.createElement("li");
    li.innerHTML = `<span>${site}</span>`;
    const btn = document.createElement("button");
    btn.textContent = "✕";
    btn.title = "削除";
    btn.addEventListener("click", () => {
      settings.excludeSites = settings.excludeSites.filter((s) => s !== site);
      save();
      renderExcludeList();
    });
    li.appendChild(btn);
    els.excludeList.appendChild(li);
  });
}

els.modeRadios.forEach((r) => {
  r.addEventListener("change", () => {
    if (r.checked) {
      settings.mode = r.value;
      save();
    }
  });
});

els.fontFamilySelect.addEventListener("change", () => {
  settings.fontFamily = els.fontFamilySelect.value;
  save();
  updateFontInfo();
});

els.weightSlider.addEventListener("input", () => {
  els.weightDisplay.textContent = els.weightSlider.value;
});
els.weightSlider.addEventListener("change", () => {
  settings.weight = parseInt(els.weightSlider.value, 10);
  save();
});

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
  els.fontWeightAxisDisplay.textContent = els.fontWeightAxis.value;
});
els.fontWeightAxis.addEventListener("change", () => {
  settings.fontWeightAxis = parseInt(els.fontWeightAxis.value, 10);
  save();
});

els.opticalSizing.addEventListener("change", () => {
  settings.opticalSizing = els.opticalSizing.checked;
  save();
});

els.fontStretch.addEventListener("input", () => {
  els.fontStretchDisplay.textContent = els.fontStretch.value;
});
els.fontStretch.addEventListener("change", () => {
  settings.fontStretch = parseInt(els.fontStretch.value, 10);
  save();
});

els.letterSpacing.addEventListener("input", () => {
  els.letterSpacingDisplay.textContent = parseFloat(els.letterSpacing.value).toFixed(1);
});
els.letterSpacing.addEventListener("change", () => {
  settings.letterSpacing = parseFloat(els.letterSpacing.value);
  save();
});

els.textShadowStrength.addEventListener("change", () => {
  settings.textShadowStrength = els.textShadowStrength.value;
  save();
});

els.gpuRasterization.addEventListener("change", () => {
  settings.gpuRasterization = els.gpuRasterization.checked;
  save();
});

els.addExcludeBtn.addEventListener("click", () => {
  const val = els.excludeInput.value.trim();
  if (!val) return;
  if (settings.excludeSites.includes(val)) return;
  settings.excludeSites.push(val);
  els.excludeInput.value = "";
  save();
  renderExcludeList();
});

els.excludeInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") els.addExcludeBtn.click();
});

load();
