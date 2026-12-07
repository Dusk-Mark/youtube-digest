const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const read = (file) => fs.readFileSync(path.join(__dirname, "..", file), "utf8");
const origin = "https://www.youtube.com";
const videoId = "ydTeb_I0b94";
const watchUrl = origin + "/watch?v=" + videoId;

function contentHarness({ sendMessage, findWatch, parseXml, setTimeout = global.setTimeout }) {
  let listener;
  const sandbox = {
    URL, setTimeout,
    location: { origin, pathname: "/watch", href: watchUrl },
    DOMParser: class { parseFromString(source) { return parseXml(source); } },
    chrome: { runtime: { sendMessage, onMessage: { addListener(fn) { listener = fn; } } } },
    document: {
      readyState: "loading",
      addEventListener() {},
      querySelector(selector) {
        assert.match(selector, /ytd-watch-flexy\[video-id="ydTeb_I0b94"\]/);
        return findWatch?.();
      },
      createElement() {
        return {
          set innerHTML(html) {
            this.value = html.replaceAll("&amp;", "&").replaceAll("&gt;", ">");
          },
        };
      },
    },
  };
  vm.createContext(sandbox);
  vm.runInContext(read("content.js"), sandbox);
  return { sandbox, listener };
}

function timedTextXml(name, attributes, text) {
  return {
    localName: name,
    getAttribute: (key) => attributes[key] ?? null,
    childNodes: [{ textContent: text }],
  };
}

function playerHarness(transport) {
  const manual = { languageCode: "en" };
  const previous = { languageCode: "ja", kind: "asr" };
  const selected = [];
  const previousTrack = transport === "xhr" ? previous : {};
  let timer;
  class Xhr extends EventTarget {
    open(method, url) { this.url = url; }
    send() {
      this.status = 200;
      this.responseText = "<transcript/>";
      this.dispatchEvent(new Event("loadend"));
    }
  }
  const initialFetch = async (url) => new Response(
    url.includes("v=" + videoId) ? '{"events":[{}]}' : '{"events":[]}',
  );
  const initialOpen = Xhr.prototype.open;
  const initialSend = Xhr.prototype.send;
  const listeners = { addListener() {} };
  const sandbox = {
    window: { fetch: initialFetch },
    XMLHttpRequest: Xhr,
    URL,
    location: { origin, pathname: "/watch", href: watchUrl },
    setTimeout(fn, ms) { assert.equal(ms, 3000); timer = fn; return 1; },
    clearTimeout() { timer = null; },
    importScripts() {},
    chrome: {
      storage: { local: { setAccessLevel: async () => {} } },
      action: { onClicked: listeners },
      sidePanel: { setPanelBehavior() {} },
      runtime: { onInstalled: listeners, onMessage: listeners },
      tabs: { onUpdated: listeners, onActivated: listeners },
    },
    document: { getElementById: () => player },
  };
  const player = {
    getVideoData: () => ({ video_id: videoId }),
    querySelector: () => ({ getAttribute: () => transport === "xhr" ? "true" : "false" }),
    getOption: (_module, key) => key === "tracklist" ? [previous, manual] : previousTrack,
    loadModule: (name) => assert.equal(name, "captions"),
    setOption(_module, _key, track) {
      selected.push(track);
      if (track !== manual) return;
      const timedText = origin + "/api/timedtext?v=" + videoId + "&lang=en&pot=fixture";
      if (transport === "fetch") {
        void sandbox.window.fetch(timedText.replace(videoId, "AAAAAAAAAAA"));
        void sandbox.window.fetch(timedText);
      } else if (transport === "xhr") {
        const request = new Xhr();
        request.open("GET", timedText);
        request.send();
      }
    },
  };
  vm.createContext(sandbox);
  vm.runInContext(read("background.js"), sandbox);
  return {
    capture: () => sandbox.capturePlayerCaptions(videoId),
    expire: () => timer(),
    selected,
    restored() {
      assert.equal(sandbox.window.fetch, initialFetch);
      assert.equal(Xhr.prototype.open, initialOpen);
      assert.equal(Xhr.prototype.send, initialSend);
      assert.equal(timer, null);
    },
  };
}

test("player capture accepts only the current video's fetch response and restores hooks", async () => {
  const player = playerHarness("fetch");
  const result = await player.capture();
  assert.equal(result.body, '{"events":[{}]}');
  assert.equal(result.language, "en");
  assert.deepEqual(Array.from(result.availableLanguages), ["ja", "en"]);
  assert.equal(Object.keys(player.selected[1]).length, 0);
  player.restored();
});

test("player capture reads XHR and restores the previously selected track", async () => {
  const player = playerHarness("xhr");
  assert.equal((await player.capture()).body, "<transcript/>");
  assert.equal(player.selected[1].languageCode, "ja");
  player.restored();
});

test("player capture stops waiting and restores hooks after three seconds", async () => {
  const player = playerHarness("timeout");
  const pending = player.capture();
  player.expire();
  assert.equal((await pending).body, undefined);
  player.restored();
});

test("player JSON3 result preserves millisecond offset and whole-second playback fields", async () => {
  let count = 0;
  const { listener } = contentHarness({ sendMessage: async (message) => {
    count += 1;
    assert.equal(message.action, "capturePlayerCaptions");
    assert.equal(message.videoId, videoId);
    return {
      language: "en",
      availableLanguages: ["en", "ja"],
      body: JSON.stringify({ events: [
        { tStartMs: 63001, dDurationMs: 1999, segs: [{ utf8: "&gt;&gt;A\n" }, { utf8: "&amp; B." }] },
        { tStartMs: 65000 },
      ] }),
    };
  } });
  const readCaptions = () => new Promise((resolve) => {
    assert.equal(listener({ action: "readYouTubeCaptions", videoId }, {}, resolve), true);
  });
  const [result, duplicate] = await Promise.all([readCaptions(), readCaptions()]);
  assert.equal(duplicate, result);
  assert.equal(count, 1);
  assert.equal(result.transcriptTextTimestamped, "[1:03] A & B.");
  assert.deepEqual(JSON.parse(JSON.stringify(result.transcript[0])), {
    text: "A & B.", offset: 63001, start: 63, duration: 1, language: "en",
  });
});

test("player XML supports legacy second timestamps and srv3 millisecond timestamps", async () => {
  const { sandbox } = contentHarness({
    sendMessage: async () => ({ language: "en", body: "<timedtext/>" }),
    parseXml: () => ({ querySelectorAll: () => [
      timedTextXml("text", { start: "1.5", dur: "2.25" }, "First"),
      timedTextXml("p", { t: "4700", d: "1100" }, "Second"),
    ] }),
  });
  const result = await sandbox.readYouTubeCaptions(videoId);
  assert.equal(result.transcriptTextTimestamped, "[0:01] First\n[0:04] Second");
  assert.deepEqual(Array.from(result.transcript, (cue) => [cue.offset, cue.duration]), [
    [1500, 2], [4700, 1],
  ]);
});

test("empty player response expands the description and reads the YouTube transcript panel", async () => {
  const actions = [];
  const button = (action) => ({ getClientRects: () => [1], click: () => actions.push(action) });
  const rows = [["1:00:00", "First"], ["1:00:03", "Second"]].map(([time, text]) => ({
    closest: () => null,
    querySelector: (selector) => ({ textContent: selector.includes("timestamp") ? time : text }),
  }));
  const { sandbox } = contentHarness({
    sendMessage: async () => ({ availableLanguages: ["en"] }),
    setTimeout: (resolve) => queueMicrotask(resolve),
    findWatch: () => ({
      querySelectorAll: () => actions.includes("show") ? rows : [],
      querySelector(selector) {
        if (selector.includes("transcript-section") && actions.includes("expand")) {
          return { querySelector: () => button("show") };
        }
        if (selector.includes("#expand")) return button("expand");
        return null;
      },
    }),
  });
  const result = await sandbox.readYouTubeCaptions(videoId);
  assert.deepEqual(actions, ["expand", "show"]);
  assert.deepEqual(Array.from(result.transcript, (cue) => [cue.start, cue.duration]), [
    [3600, 3], [3603, 0],
  ]);
});

test("navigation drops a captured response before it can read the new video's panel", async () => {
  const { sandbox } = contentHarness({
    sendMessage: async () => {
      sandbox.location.href = origin + "/watch?v=AAAAAAAAAAA";
      return { body: '{"events":[]}' };
    },
    findWatch: () => assert.fail("stale request should not read the panel"),
  });
  assert.equal((await sandbox.readYouTubeCaptions(videoId)).error, "VIDEO_CHANGED");
});
