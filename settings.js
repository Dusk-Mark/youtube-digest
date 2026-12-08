/** Shared defaults and validation for the extension's AI settings. */
var YTD_SETTINGS = (() => {
  const STORAGE_KEY = "ytd_settings";
  const DEFAULTS = Object.freeze({
    provider: "qwen",
    aiApiKey: "",
    aiBaseUrl: "https://platform.qianwenai.com/api/v1",
    aiModel: "qwen-flash",
  });

  function trimString(value) {
    return typeof value === "string" ? value.trim() : "";
  }

  const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

  function isLocalAiEndpoint(baseUrl) {
    return LOCAL_HOSTS.has(new URL(baseUrl).hostname);
  }

  function isQwenEndpoint(baseUrl) {
    const { hostname, pathname } = new URL(baseUrl);
    return hostname === new URL(DEFAULTS.aiBaseUrl).hostname ||
      (/^dashscope(?:-intl|-us)?\.aliyuncs\.com$/.test(hostname) &&
        /^\/compatible-mode(?:\/|$)/.test(pathname));
  }

  function normalizeBaseUrl(value) {
    const url = new URL(trimString(value) || DEFAULTS.aiBaseUrl);
    const supportedProtocol = url.protocol === "https:"
      || (url.protocol === "http:" && isLocalAiEndpoint(url.href));
    if (!supportedProtocol || url.username || url.password || url.search || url.hash) {
      throw new Error("Enter an HTTPS API base URL or a local HTTP URL without credentials, query, or fragment.");
    }
    return url.href.replace(/\/+$/, "").replace(/\/chat\/completions$/, "");
  }

  function normalize(input = {}) {
    // Keys saved for older providers must never be sent to the new endpoint.
    if (input?.provider && input.provider !== DEFAULTS.provider) {
      return { ...DEFAULTS };
    }
    return {
      provider: DEFAULTS.provider,
      aiApiKey: trimString(input?.aiApiKey),
      aiBaseUrl: normalizeBaseUrl(input?.aiBaseUrl),
      aiModel: trimString(input?.aiModel) || DEFAULTS.aiModel,
      ...(input?.disableQwenThinking === true ? { disableQwenThinking: true } : {}),
    };
  }

  function migrateSettings(input) {
    const settings = normalize(input);
    return {
      settings,
      migrated: Boolean(input?.provider && input.provider !== DEFAULTS.provider),
    };
  }

  function chatCompletionsUrl(settings = DEFAULTS) {
    return `${settings.aiBaseUrl}/chat/completions`;
  }

  function additionalHostPermission(baseUrl) {
    const { protocol, hostname } = new URL(baseUrl);
    if (hostname === new URL(DEFAULTS.aiBaseUrl).hostname) return null;
    return `${protocol}//${hostname}/*`;
  }

  function canonicalYouTubeUrl(videoId) {
    const normalized = String(videoId || "").trim();
    if (!/^[A-Za-z0-9_-]{6,20}$/.test(normalized)) {
      throw new Error("Invalid YouTube video ID.");
    }
    return `https://www.youtube.com/watch?v=${normalized}`;
  }

  return {
    STORAGE_KEY,
    DEFAULTS,
    normalize,
    migrateSettings,
    chatCompletionsUrl,
    additionalHostPermission,
    isQwenEndpoint,
    isLocalAiEndpoint,
    canonicalYouTubeUrl,
  };
})();

if (typeof module !== "undefined" && module.exports) {
  module.exports = YTD_SETTINGS;
}
