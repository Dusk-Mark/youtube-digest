const test = require("node:test");
const assert = require("node:assert/strict");
const settings = require("../settings.js");

test("Qwen defaults accept a key without additional configuration", () => {
  const config = settings.normalize({ aiApiKey: "  example-key  " });
  assert.deepEqual(config, {
    provider: "qwen",
    aiApiKey: "example-key",
    aiBaseUrl: "https://platform.qianwenai.com/api/v1",
    aiModel: "qwen-flash",
  });
  assert.equal(settings.chatCompletionsUrl(config),
    "https://platform.qianwenai.com/api/v1/chat/completions");
  assert.equal(settings.additionalHostPermission(config.aiBaseUrl), null);
});

test("custom HTTPS origin and model survive normalization", () => {
  const config = settings.normalize({
    provider: "qwen",
    aiApiKey: "example-key",
    aiBaseUrl: " https://api.example.com/v1/ ",
    aiModel: " qwen3.8-flash ",
  });
  assert.equal(config.aiModel, "qwen3.8-flash");
  assert.equal(settings.chatCompletionsUrl(config),
    "https://api.example.com/v1/chat/completions");
  assert.equal(settings.additionalHostPermission(config.aiBaseUrl),
    "https://api.example.com/*");
  for (const aiBaseUrl of [
    "http://api.example.com",
    "https://user:pass@api.example.com",
    "https://api.example.com/v1?token=value",
  ]) assert.throws(() => settings.normalize({ aiBaseUrl }));
});

test("loopback endpoints support HTTP and request permission for the exact host", () => {
  for (const host of ["localhost", "127.0.0.1", "[::1]"]) {
    const url = "http://" + host + ":11434/v1/chat/completions/";
    const config = settings.normalize({ aiBaseUrl: url });
    assert.equal(config.aiApiKey, "");
    assert.equal(settings.chatCompletionsUrl(config), url.slice(0, -1));
    assert.equal(settings.additionalHostPermission(config.aiBaseUrl), "http://" + host + "/*");
  }
});

test("legacy provider credentials are cleared and migration is idempotent", () => {
  for (const provider of ["deepseek", "custom"]) {
    const first = settings.migrateSettings({
      provider,
      aiApiKey: "old-key",
      aiBaseUrl: "https://api.example.com/v1",
      aiModel: "old-model",
      supadataApiKey: "old-transcript-key",
    });
    assert.equal(first.migrated, true);
    assert.deepEqual(first.settings, settings.DEFAULTS);
    const second = settings.migrateSettings(first.settings);
    assert.equal(second.migrated, false);
    assert.deepEqual(second.settings, first.settings);
  }
});

test("canonical watch URL validates the video ID", () => {
  assert.equal(settings.canonicalYouTubeUrl("ydTeb_I0b94"),
    "https://www.youtube.com/watch?v=ydTeb_I0b94");
  assert.throws(() => settings.canonicalYouTubeUrl('"><script>'), /Invalid YouTube video ID/);
});
