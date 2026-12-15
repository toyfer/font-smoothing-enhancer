(() => {
  if (shouldSkipPage()) return;

  const STORAGE_KEY = "fontSmoothingSettings";
  const STYLE_IDS = {
    core: "__fse_core",
    replace: "__fse_replace",
    fontface: "__fse_fontface",
  };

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

  let settings = { ...defaults };
  let canvasPatched = false;
  let fontLoadToken = 0;
  const loadedFontKeys = new Set();
  const fontBufferCache = new Map();

  const FONT_INFO = {
    "IBM Plex Sans JP": {
      type: "static",
      weights: [300, 400, 500, 700],
      fallbackFamily:
        '"IBM Plex Sans JP", "Noto Sans JP", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      localFiles: [
        { file: "ibm-plex-sans-jp-japanese-300-normal.woff2", weight: "300", unicodeRange: "U+3000-30FF, U+3400-4DBF, U+4E00-9FFF, U+F900-FAFF, U+FF00-FFEF" },
        { file: "ibm-plex-sans-jp-japanese-400-normal.woff2", weight: "400", unicodeRange: "U+3000-30FF, U+3400-4DBF, U+4E00-9FFF, U+F900-FAFF, U+FF00-FFEF" },
        { file: "ibm-plex-sans-jp-japanese-500-normal.woff2", weight: "500", unicodeRange: "U+3000-30FF, U+3400-4DBF, U+4E00-9FFF, U+F900-FAFF, U+FF00-FFEF" },
        { file: "ibm-plex-sans-jp-japanese-700-normal.woff2", weight: "700", unicodeRange: "U+3000-30FF, U+3400-4DBF, U+4E00-9FFF, U+F900-FAFF, U+FF00-FFEF" },
        { file: "ibm-plex-sans-jp-latin-300-normal.woff2", weight: "300", unicodeRange: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" },
        { file: "ibm-plex-sans-jp-latin-400-normal.woff2", weight: "400", unicodeRange: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" },
        { file: "ibm-plex-sans-jp-latin-500-normal.woff2", weight: "500", unicodeRange: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" },
        { file: "ibm-plex-sans-jp-latin-700-normal.woff2", weight: "700", unicodeRange: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" },
      ],
    },
    "Noto Sans JP": {
      type: "static",
      weights: [400, 500, 700],
      fallbackFamily:
        '"Noto Sans JP", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      localFiles: [
        { file: "noto-sans-jp-japanese-400-normal.woff2", weight: "400", unicodeRange: "U+3000-30FF, U+3400-4DBF, U+4E00-9FFF, U+F900-FAFF, U+FF00-FFEF" },
        { file: "noto-sans-jp-japanese-500-normal.woff2", weight: "500", unicodeRange: "U+3000-30FF, U+3400-4DBF, U+4E00-9FFF, U+F900-FAFF, U+FF00-FFEF" },
        { file: "noto-sans-jp-japanese-700-normal.woff2", weight: "700", unicodeRange: "U+3000-30FF, U+3400-4DBF, U+4E00-9FFF, U+F900-FAFF, U+FF00-FFEF" },
        { file: "noto-sans-jp-latin-400-normal.woff2", weight: "400", unicodeRange: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" },
        { file: "noto-sans-jp-latin-500-normal.woff2", weight: "500", unicodeRange: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" },
        { file: "noto-sans-jp-latin-700-normal.woff2", weight: "700", unicodeRange: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" },
      ],
    },
    Inter: {
      type: "variable",
      weightRange: "100 900",
      fallbackFamily:
        '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      localFiles: [
        {
          file: "inter-latin-wght-normal.woff2",
          weight: "100 900",
          unicodeRange:
            "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
        },
        {
          file: "inter-latin-ext-wght-normal.woff2",
          weight: "100 900",
          unicodeRange:
            "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF",
        },
      ],
    },
    "BIZ UDPGothic": {
      type: "static",
      weights: [400, 700],
      fallbackFamily: '"BIZ UDPGothic", "Noto Sans JP", sans-serif',
      localFiles: [
        { file: "biz-udpgothic-japanese-400-normal.woff2", weight: "400", unicodeRange: "U+3000-30FF, U+3400-4DBF, U+4E00-9FFF, U+F900-FAFF, U+FF00-FFEF" },
        { file: "biz-udpgothic-japanese-700-normal.woff2", weight: "700", unicodeRange: "U+3000-30FF, U+3400-4DBF, U+4E00-9FFF, U+F900-FAFF, U+FF00-FFEF" },
        { file: "biz-udpgothic-latin-400-normal.woff2", weight: "400", unicodeRange: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" },
        { file: "biz-udpgothic-latin-700-normal.woff2", weight: "700", unicodeRange: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" },
      ],
    },
    Meiryo: {
      type: "system",
      fallbackFamily: '"Meiryo", "Noto Sans JP", sans-serif',
    },
    "Yu Gothic UI": {
      type: "system",
      fallbackFamily: '"Yu Gothic UI", "Noto Sans JP", sans-serif',
    },
  };

  function shouldSkipPage() {
    try {
      const href = String(location.href || "");
      const path = String(location.pathname || "");
      const search = String(location.search || "");
      const hash = String(location.hash || "");

      if (/\.pdf($|[?#])/i.test(href) || /\.pdf$/i.test(path)) return true;
      if (/[?&]pdf=/i.test(search) || /#.*\.pdf/i.test(hash)) return true;

      const ct = document.contentType || "";
      if (/application\/pdf/i.test(ct)) return true;

      if (location.protocol === "chrome-extension:" || location.protocol === "chrome:" || location.protocol === "edge:") {
        return true;
      }

      if (document.querySelector("embed[type='application/pdf'], object[type='application/pdf'], embed[src*='.pdf' i], object[data*='.pdf' i]")) {
        return true;
      }

      if (document.querySelector("pdf-viewer, #viewer.pdfViewer, .pdfViewer, viewer-pdf-toolbar, cr-pdf-viewer")) {
        return true;
      }
    } catch (_) {
      return true;
    }
    return false;
  }

  function getFontInfo(name) {
    return FONT_INFO[name] || FONT_INFO["IBM Plex Sans JP"];
  }

  function extensionFontURL(file) {
    try {
      return chrome.runtime.getURL(`fonts/${file}`);
    } catch (_) {
      return "";
    }
  }

  function currentHost() {
    try {
      return location.hostname.replace(/^www\./, "");
    } catch (_) {
      return "";
    }
  }

  function isExcluded() {
    if (shouldSkipPage()) return true;
    const host = currentHost();
    return (settings.excludeSites || []).some(
      (p) => p === host || (p.startsWith("*.") && host.endsWith(p.slice(1)))
    );
  }

  function removeStyle(id) {
    document.getElementById(id)?.remove();
  }

  function ensureStyle(id, cssText) {
    let el = document.getElementById(id);
    if (!el) {
      el = document.createElement("style");
      el.id = id;
      (document.documentElement || document.head || document).appendChild(el);
    }
    if (el.textContent !== cssText) {
      el.textContent = cssText;
    }
    return el;
  }

  function buildLocalFontFaceCSS(fontName, info) {
    if (!info.localFiles || !info.localFiles.length) return "";
    return info.localFiles
      .map((entry) => {
        const url = extensionFontURL(entry.file);
        if (!url) return "";
        return `
@font-face {
  font-family: "${fontName}";
  font-style: normal;
  font-weight: ${entry.weight};
  font-display: swap;
  src: url("${url}") format("woff2");
  unicode-range: ${entry.unicodeRange};
}`;
      })
      .join("\n");
  }

  function injectFontFaceCSS() {
    if (!settings.enabled || isExcluded()) {
      removeStyle(STYLE_IDS.fontface);
      return;
    }

    const fontName = settings.fontFamily || "IBM Plex Sans JP";
    const info = getFontInfo(fontName);
    if (info.type === "system") {
      removeStyle(STYLE_IDS.fontface);
      return;
    }

    const css = buildLocalFontFaceCSS(fontName, info);
    if (css) ensureStyle(STYLE_IDS.fontface, css);
  }

  async function loadFontBuffer(file) {
    if (fontBufferCache.has(file)) return fontBufferCache.get(file);
    const url = extensionFontURL(file);
    if (!url) throw new Error("no url");
    const res = await fetch(url);
    if (!res.ok) throw new Error(`fetch ${res.status}`);
    const buf = await res.arrayBuffer();
    fontBufferCache.set(file, buf);
    return buf;
  }

  function loadFontViaFontFaceAPI() {
    if (!settings.fontFaceAPI || !settings.enabled || isExcluded()) return;
    if (typeof FontFace === "undefined" || !document.fonts) {
      injectFontFaceCSS();
      return;
    }

    const fontName = settings.fontFamily || "IBM Plex Sans JP";
    const info = getFontInfo(fontName);
    if (info.type === "system" || !info.localFiles) return;

    const token = ++fontLoadToken;

    info.localFiles.forEach((entry) => {
      const key = `${fontName}|${entry.file}`;
      if (loadedFontKeys.has(key)) return;

      const descriptors = {
        style: "normal",
        weight: entry.weight,
        display: "swap",
      };
      if (entry.unicodeRange) descriptors.unicodeRange = entry.unicodeRange;

      loadFontBuffer(entry.file)
        .then((buffer) => {
          if (token !== fontLoadToken) return null;
          const face = new FontFace(fontName, buffer, descriptors);
          return face.load();
        })
        .then((loaded) => {
          if (!loaded || token !== fontLoadToken) return;
          document.fonts.add(loaded);
          loadedFontKeys.add(key);
        })
        .catch(() => {
          if (token !== fontLoadToken) return;
          try {
            const url = extensionFontURL(entry.file);
            if (!url) return;
            const face = new FontFace(
              fontName,
              `url("${url}") format("woff2")`,
              descriptors
            );
            face
              .load()
              .then((loaded) => {
                if (token !== fontLoadToken) return;
                document.fonts.add(loaded);
                loadedFontKeys.add(key);
              })
              .catch(() => {
                if (token !== fontLoadToken) return;
                injectFontFaceCSS();
              });
          } catch (_) {
            injectFontFaceCSS();
          }
        });
    });
  }

  function fontReplaceRules() {
    if (!settings.replaceFonts) return "";
    const fontName = settings.fontFamily || "IBM Plex Sans JP";
    const info = getFontInfo(fontName);
    const fallback = info.fallbackFamily;

    return `
      body, p, div, span, li, td, th, a, button, input, textarea, select,
      h1, h2, h3, h4, h5, h6, pre, code, blockquote, label, legend {
        font-family: ${fallback} !important;
      }
      [style*="MS Gothic"],
      [style*="MS PGothic"],
      [style*="MS UI Gothic"],
      [style*="ＭＳ ゴシック"],
      [style*="ＭＳ Ｐゴシック"],
      [style*="Yu Gothic"],
      [style*="游ゴシック"] {
        font-family: ${fallback} !important;
      }
    `;
  }

  function variableFontCSS() {
    if (!settings.variableFont) return "";
    const fontName = settings.fontFamily || "IBM Plex Sans JP";
    const info = getFontInfo(fontName);
    if (info.type !== "variable") return "";

    const wght = settings.fontWeightAxis || settings.weight || 450;
    const opsz = settings.opticalSizing ? "auto" : "none";
    const ls = settings.letterSpacing || 0;

    return `
      body, p, div, span, li, td, th, a, button, input, textarea,
      h1, h2, h3, h4, h5, h6 {
        font-variation-settings: "wght" ${wght} !important;
        font-optical-sizing: ${opsz} !important;
        ${ls !== 0 ? `letter-spacing: ${ls}px !important;` : ""}
      }
    `;
  }

  function snapWeight(available, desired) {
    return available.reduce((prev, curr) =>
      Math.abs(curr - desired) < Math.abs(prev - desired) ? curr : prev
    );
  }

  function staticFontWeightCSS() {
    const fontName = settings.fontFamily || "IBM Plex Sans JP";
    const info = getFontInfo(fontName);
    if (info.type !== "static") return "";

    const snapped = snapWeight(info.weights, settings.weight || 450);
    const ls = settings.letterSpacing || 0;

    return `
      body, p, div, span, li, td, th, a, button, input, textarea,
      h1, h2, h3, h4, h5, h6 {
        font-weight: ${snapped} !important;
        ${ls !== 0 ? `letter-spacing: ${ls}px !important;` : ""}
      }
    `;
  }

  function getTextShadowCSS() {
    const strength = settings.textShadowStrength || "light";
    const presets = {
      none: "",
      light: "text-shadow: rgba(0,0,0,0.01) 0 0 0.1px !important;",
      medium:
        "text-shadow: rgba(0,0,0,0.02) 0 0 0.2px, rgba(0,0,0,0.01) 0 0 0.4px !important;",
      strong:
        "text-shadow: rgba(0,0,0,0.04) 0 0 0.3px, rgba(0,0,0,0.03) 0 0 0.5px !important;",
    };
    return presets[strength] || presets.light;
  }

  function smoothingCSS() {
    const weight = settings.weight || 450;
    const textShadow = getTextShadowCSS();
    const varFontCSS = variableFontCSS();
    const staticWeightCSS = staticFontWeightCSS();
    const gpuCSS = settings.gpuRasterization
      ? "html { -webkit-transform: translateZ(0); will-change: auto; }"
      : "";

    const rules = [];

    switch (settings.mode) {
      case "aggressive":
        rules.push(`
          *:not(embed):not(object):not(img):not(video):not(canvas):not(svg) {
            -webkit-font-smoothing: antialiased !important;
            -moz-osx-font-smoothing: grayscale !important;
            text-rendering: optimizeLegibility !important;
            font-synthesis: none !important;
            text-shadow: rgba(0,0,0,0.04) 0 0 0.3px, rgba(0,0,0,0.03) 0 0 0.5px !important;
          }
          body, p, div, span, li, td, th, a, button, input, textarea,
          h1, h2, h3, h4, h5, h6 {
            font-weight: ${weight} !important;
          }
        `);
        break;

      case "balanced":
        rules.push(`
          *:not(embed):not(object):not(img):not(video):not(canvas):not(svg) {
            -webkit-font-smoothing: antialiased !important;
            -moz-osx-font-smoothing: grayscale !important;
            text-rendering: optimizeLegibility !important;
            font-synthesis: none !important;
          }
          body, p, div, span, li, td, th, a {
            ${textShadow}
          }
          body, p, div, span, li, td, th, a, button, input, textarea,
          h1, h2, h3, h4, h5, h6 {
            font-weight: ${weight} !important;
          }
        `);
        break;

      case "light":
        rules.push(`
          *:not(embed):not(object):not(img):not(video):not(canvas):not(svg) {
            -webkit-font-smoothing: antialiased !important;
            -moz-osx-font-smoothing: grayscale !important;
          }
          body, p, div, span, li, td, th, a {
            ${textShadow}
          }
        `);
        break;

      case "custom":
      default:
        rules.push(`
          *:not(embed):not(object):not(img):not(video):not(canvas):not(svg) {
            -webkit-font-smoothing: antialiased !important;
            -moz-osx-font-smoothing: grayscale !important;
            text-rendering: optimizeLegibility !important;
            font-synthesis: none !important;
          }
          body, p, div, span, li, td, th, a {
            ${textShadow}
          }
          body, p, div, span, li, td, th, a, button, input, textarea,
          h1, h2, h3, h4, h5, h6 {
            font-weight: ${weight} !important;
          }
        `);
        break;
    }

    if (settings.stroke) {
      rules.push(`
        body, p, span, li, td, th, a, button, input, textarea {
          -webkit-text-stroke: 0.15px !important;
          -webkit-text-stroke-color: currentColor !important;
          paint-order: stroke fill !important;
        }
      `);
    }

    if (varFontCSS) rules.push(varFontCSS);
    if (staticWeightCSS) rules.push(staticWeightCSS);
    if (gpuCSS) rules.push(gpuCSS);

    return rules.join("\n");
  }

  function injectStyles() {
    if (!settings.enabled || isExcluded()) {
      removeStyle(STYLE_IDS.core);
      removeStyle(STYLE_IDS.replace);
      removeStyle(STYLE_IDS.fontface);
      return;
    }

    injectFontFaceCSS();
    loadFontViaFontFaceAPI();
    ensureStyle(STYLE_IDS.replace, fontReplaceRules());
    ensureStyle(STYLE_IDS.core, smoothingCSS());
  }

  function patchCanvas() {
    if (canvasPatched) return;
    if (typeof CanvasRenderingContext2D === "undefined") return;

    try {
      const ctx2d = CanvasRenderingContext2D.prototype;
      const origFillText = ctx2d.fillText;
      const origStrokeText = ctx2d.strokeText;
      const origMeasure = ctx2d.measureText;

      const applyHint = (ctx) => {
        if (!settings.canvasPatch || !settings.enabled || isExcluded()) return;
        try {
          if ("textRendering" in ctx) {
            ctx.textRendering = "optimizeLegibility";
          }
        } catch (_) {}
      };

      ctx2d.fillText = function (...args) {
        applyHint(this);
        return origFillText.apply(this, args);
      };

      ctx2d.strokeText = function (...args) {
        applyHint(this);
        return origStrokeText.apply(this, args);
      };

      ctx2d.measureText = function (...args) {
        applyHint(this);
        return origMeasure.apply(this, args);
      };

      canvasPatched = true;
    } catch (_) {}
  }

  function applyAll() {
    if (shouldSkipPage()) return;
    injectStyles();
    if (settings.canvasPatch && settings.enabled && !isExcluded()) {
      patchCanvas();
    }
  }

  chrome.storage.local.get(STORAGE_KEY, (data) => {
    if (chrome.runtime.lastError) {
      applyAll();
      return;
    }
    if (data[STORAGE_KEY]) {
      settings = { ...defaults, ...data[STORAGE_KEY] };
    }
    applyAll();
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local" || !changes[STORAGE_KEY]) return;
    if (shouldSkipPage()) return;
    settings = { ...defaults, ...(changes[STORAGE_KEY].newValue || {}) };
    loadedFontKeys.clear();
    applyAll();
  });

  if (window.MutationObserver && !shouldSkipPage()) {
    let observerTimer;
    const observer = new MutationObserver((mutations) => {
      if (!settings.enabled || isExcluded()) return;
      let needsCore = !document.getElementById(STYLE_IDS.core);
      let needsFont = !document.getElementById(STYLE_IDS.fontface);
      if (!needsCore && !needsFont) {
        for (const m of mutations) {
          if (m.type === "childList") {
            for (const node of m.removedNodes) {
              if (node.id === STYLE_IDS.core) needsCore = true;
              if (node.id === STYLE_IDS.fontface) needsFont = true;
            }
          }
        }
      }
      if (!needsCore && !needsFont) return;
      clearTimeout(observerTimer);
      observerTimer = setTimeout(() => {
        if (shouldSkipPage() || isExcluded() || !settings.enabled) return;
        if (!document.getElementById(STYLE_IDS.core)) injectStyles();
        else if (!document.getElementById(STYLE_IDS.fontface)) injectFontFaceCSS();
      }, 400);
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
  }

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && settings.enabled && !isExcluded() && !shouldSkipPage()) {
      if (!document.getElementById(STYLE_IDS.core)) injectStyles();
    }
  });
})();
