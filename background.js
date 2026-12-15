const DEFAULT_SETTINGS = {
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

const SYSTEM_FONT_FAMILIES = new Set(["Meiryo", "Yu Gothic UI"]);
const GENERIC_FAMILIES = ["standard", "sansserif", "serif", "fixed"];
const SCRIPTS = ["Jpan", "Zyyy"];

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get("fontSmoothingSettings", (data) => {
    if (chrome.runtime.lastError) return;
    if (!data.fontSmoothingSettings) {
      chrome.storage.local.set({
        fontSmoothingSettings: { ...DEFAULT_SETTINGS },
      });
    }
  });
  applyFontSettings();
});

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg.action === "getSettings") {
    chrome.storage.local.get("fontSmoothingSettings", (data) => {
      if (chrome.runtime.lastError) {
        sendResponse({ ...DEFAULT_SETTINGS });
        return;
      }
      sendResponse({ ...DEFAULT_SETTINGS, ...(data.fontSmoothingSettings || {}) });
    });
    return true;
  }

  if (msg.action === "setSettings") {
    const settings = { ...DEFAULT_SETTINGS, ...(msg.settings || {}) };
    chrome.storage.local.set({ fontSmoothingSettings: settings }, () => {
      if (chrome.runtime.lastError) {
        sendResponse({ success: false, error: chrome.runtime.lastError.message });
        return;
      }
      applyFontSettings(settings);
      sendResponse({ success: true });
    });
    return true;
  }

  if (msg.action === "getCurrentHost") {
    chrome.tabs.query({ active: true, lastFocusedWindow: true }, (tabs) => {
      if (chrome.runtime.lastError) {
        sendResponse("");
        return;
      }
      try {
        const raw = tabs?.[0]?.url || "";
        if (!raw || raw.startsWith("chrome://") || raw.startsWith("chrome-extension://") || raw.startsWith("edge://") || raw.startsWith("about:")) {
          sendResponse("");
          return;
        }
        const url = new URL(raw);
        sendResponse(url.hostname.replace(/^www\./, ""));
      } catch (_) {
        sendResponse("");
      }
    });
    return true;
  }
});

function applyFontSettings(settings) {
  if (!settings) {
    chrome.storage.local.get("fontSmoothingSettings", (data) => {
      if (chrome.runtime.lastError) return;
      doApplyFontSettings({
        ...DEFAULT_SETTINGS,
        ...(data.fontSmoothingSettings || {}),
      });
    });
    return;
  }
  doApplyFontSettings(settings);
}

function doApplyFontSettings(settings) {
  if (!chrome.fontSettings) return;

  if (!settings.fontSettingsAPI || !settings.enabled) {
    clearAllFontSettings();
    return;
  }

  const fontName = settings.fontFamily || "IBM Plex Sans JP";

  if (!SYSTEM_FONT_FAMILIES.has(fontName)) {
    clearAllFontSettings();
    return;
  }

  chrome.fontSettings.getFontList((fonts) => {
    if (chrome.runtime.lastError) return;
    const list = fonts || [];
    const match = list.find(
      (f) =>
        f.fontId === fontName ||
        f.displayName === fontName ||
        f.fontId.toLowerCase() === fontName.toLowerCase() ||
        f.displayName.toLowerCase() === fontName.toLowerCase()
    );
    if (!match) {
      clearAllFontSettings();
      return;
    }

    GENERIC_FAMILIES.forEach((family) => {
      SCRIPTS.forEach((script) => {
        try {
          chrome.fontSettings.setFont({
            genericFamily: family,
            script,
            fontId: match.fontId,
          });
        } catch (_) {}
      });
    });
  });
}

function clearAllFontSettings() {
  if (!chrome.fontSettings) return;
  GENERIC_FAMILIES.forEach((family) => {
    SCRIPTS.forEach((script) => {
      try {
        chrome.fontSettings.clearFont({ genericFamily: family, script });
      } catch (_) {}
    });
    try {
      chrome.fontSettings.clearFont({ genericFamily: family });
    } catch (_) {}
  });
}
