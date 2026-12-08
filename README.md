# YouTube Digest

[English](README.md) | [简体中文](README.zh-CN.md)

**This edition includes changes by the nilingdusk team.**

## Changes by nilingdusk

- **Qwen and OpenAI-compatible AI services.** Qwen-Flash is the default. Settings supports OpenAI, other providers with a compatible `/chat/completions` endpoint, and local services such as Ollama.
- **Direct YouTube captions.** The extension reads captions from YouTube's player and falls back to YouTube's transcript panel. Original captions no longer require a third-party transcript service or API key.
- **Timestamp and storage compatibility.** Caption links still seek to the video timestamp, and existing notes and cached results can be reused. Automated tests cover both caption sources, video navigation, and AI request formats.

Thanks to **Zara Zhang and the upstream contributors** for creating and open-sourcing YouTube Digest. [Original GitHub repository](https://github.com/zarazhangrui/youtube-digest)

Contact [normal@nilingdusk.com](mailto:normal@nilingdusk.com) · Personal blog [blog.nilingdusk.com](https://blog.nilingdusk.com)

## About YouTube Digest

Turn every YouTube video into a resource for deep learning. YouTube Digest brings transcripts, bilingual translation, AI overviews, explanations, and timestamped notes into one Chrome side panel, so you can study ideas and language without losing your place.

- Turn captions into a readable, searchable learning resource.
- Learn languages with the original transcript, a Simplified Chinese translation, or an aligned bilingual view.
- Build understanding with an AI overview, chapters, key quotes, and selected-text explanations.
- Navigate long videos by clicking timestamps in the transcript, overview, or notes.
- Save polished timestamped notes for later study.
- Keep control of your data with your own API keys, local Chrome storage, and no analytics or telemetry.

YouTube Digest is a bring-your-own-key project installed locally from GitHub. It is not available through the Chrome Web Store, does not include API credits, and does not run a developer-operated server.

![YouTube Digest demo](YouTube%20Digest%20demo.png)

## New in v1.2.0

- Search transcript words or phrases and move through every match.
- Use one Original, Chinese, or bilingual setting across Transcript, Overview, and Notes. New videos stay in Original by default.
- Translate visible Overview and Notes content progressively in small cached batches.
- Explain selected transcript text or save it directly as a timestamped note.
- Keep your transcript position across navigation, with the panel closing automatically outside YouTube video pages.

## Install with your coding agent

You do not need to understand the code or use the command line. Send this message to your coding agent:

> Download or clone this project into a permanent folder I choose, tell me its exact full path, and use that same folder for Chrome's Load unpacked step. If I need a suggestion during this first installation, offer `~/Documents/youtube-digest` on macOS or Linux, or `%USERPROFILE%\Documents\youtube-digest` on Windows, but do not assume either path. Walk me through installation and setup in simple terms. Repository URL for this edition: [paste the current GitHub repository URL]

Your agent should:

1. Ask where you want to keep the project, download or clone it there, and tell you the exact full path. If you want a suggestion, it can offer `~/Documents/youtube-digest` on macOS or Linux, or `%USERPROFILE%\Documents\youtube-digest` on Windows.
2. Open Qwen AI Platform and help you create your own account.
3. Walk you through selecting the exact project folder you chose in Chrome with **Load unpacked**.
4. Show you where to enter your API keys in the extension's **Settings** page.
5. Open a YouTube video with captions and confirm the transcript and translation work.

Keep this folder in the same place after installation. If you move or delete it, Chrome's unpacked extension stops working until you load the extension again from its new permanent folder.

Never paste an API key into an AI chat, source file, screenshot, or public message. Enter keys yourself, directly in the YouTube Digest Settings page. Your coding agent can point to the correct field without seeing the key.

## Install manually

If you prefer to do it yourself:

1. Open the GitHub repository for this edition.
2. Choose **Code**, then **Download ZIP**.
3. Choose a permanent folder and unzip the project there. Optional suggestions are `~/Documents/youtube-digest` on macOS or Linux, or `%USERPROFILE%\Documents\youtube-digest` on Windows. You may use a different folder.
4. In Chrome, open `chrome://extensions`.
5. Turn on **Developer mode**.
6. Click **Load unpacked**.
7. Select the exact project folder you chose, which must contain `manifest.json`.
8. Pin YouTube Digest from Chrome's Extensions menu if you want quick access.

Because this is an unpacked extension, it does not update automatically. After downloading an update or changing local files, click **Reload** on the YouTube Digest card at `chrome://extensions`, then refresh open YouTube tabs. Moving or deleting the source folder breaks the unpacked extension until you load it again from the new location.

## Set up your API key

Sign in to [Qwen AI Platform](https://platform.qianwenai.com) and create an API key. Paste the key into **API key** in YouTube Digest Settings and select **Save settings**.

The default Base URL is `https://platform.qianwenai.com/api/v1` and the model is `qwen-flash`. To use another OpenAI-compatible Chat Completions provider, enter its Base URL, model ID, and API key. For OpenAI, use `https://api.openai.com/v1`. Local endpoints such as `http://localhost:11434/v1` can omit the key if the server allows it. Chrome requests access to a different host when you save. Qwen AI Platform and supported DashScope endpoints send `enable_thinking: false` automatically. For a custom gateway that forwards this parameter, enable **Disable Qwen thinking on a custom endpoint** in Settings.

## Use YouTube Digest

1. Open a standard YouTube watch page with captions.
2. Click the YouTube Digest extension icon to open the side panel.
3. In **Transcript**, choose **中文** or **双语**, select all captions or a 10-minute range, then click **翻译**. Results appear batch by batch. **停止** cancels the current request and keeps completed translations.
4. Open **Overview** when you want AI-generated chapters and key quotes.
5. Select transcript text when you want an AI explanation.
6. Save a note from the player or a key quote, then revisit it from **Notes**.

## What works today

- Google Chrome 116 or newer, using the Side Panel API.
- Standard `youtube.com/watch` video pages.
- YouTube captions fetched directly, with manual tracks preferred over automatic tracks and the default track or English preferred among eligible tracks.
- Original, Simplified Chinese, and aligned bilingual transcript views.
- AI overviews, selected-text explanations, translation, and automatic note polishing.
- Local notes and a local cache for recent transcript and digest results.
- Qwen-Flash by default for all AI features.

Shorts, live streams, private or access-restricted videos, and videos without available captions may not work. Firefox, Safari, mobile browsers, and other Chromium browsers are not currently tested or supported.

Check current model access, usage, and pricing in your [Qwen AI Platform account](https://platform.qianwenai.com).

## Remix it with your coding agent

This is a personal remix project. Upstream issues and pull requests are not accepted. If something breaks or you want a new feature, download or fork your own copy and ask your coding agent to fix, remix, or personalize it for you.

YouTube Digest uses plain HTML, CSS, and JavaScript with no build step, so it is a friendly starting point for agent-assisted projects. Ideas to try:

- Add more translation languages and let each person choose a learning language.
- Create customized summary templates for lectures, interviews, tutorials, reviews, or research talks.
- Build a vocabulary notebook that saves a word, its sentence, meaning, and video timestamp.
- Export notes and vocabulary to Markdown, CSV, Anki, or another study tool.
- Add personal topic filters that highlight the chapters most relevant to a goal.
- Add optional local-model support for a different privacy and cost tradeoff.
- Improve accessibility with keyboard navigation, font controls, and higher-contrast themes.

Ask your agent to preserve the bring-your-own-key model, keep secrets out of source files, run the checks below, and test the remix on real videos.

If you need to change the AI integration itself, first open the exact YouTube Digest project folder that Chrome loaded through **Load unpacked** in your coding agent. Then open YouTube Digest Settings and use **Copy customization prompt**. Replace the `[PROVIDER]` and `[MODEL]` placeholders before sending it. Do not include any API key in the prompt or chat. After the agent updates your local copy, enter the key yourself in the Settings field it identifies.

## Privacy and data flow

YouTube Digest makes provider requests directly from the extension:

1. It reads captions from YouTube using the current browser session.
2. It sends the transcript and relevant video metadata to the AI endpoint in Settings when you request AI features.
3. Focused features send only the content they need, such as selected text with context or small transcript batches for translation.
4. It stores keys, settings, notes, and recent cache entries locally in Chrome.

There is no YouTube Digest account system, advertising, analytics, or telemetry. YouTube and the configured AI service process requests under their own terms and privacy policies. See [PRIVACY.md](PRIVACY.md) for details.

## Troubleshooting

### The Digest button is missing on a YouTube video

- At `chrome://extensions`, find YouTube Digest and click **Reload**, then refresh the YouTube tab.
- Confirm that you are on a standard `https://www.youtube.com/watch?...` page, not a Short, embed, or live page.
- The current version automatically follows YouTube when its responsive action bar changes. Wait a moment after the page finishes loading.
- If you have an older downloaded copy, resizing the YouTube window horizontally once may reveal the button. Then download the latest version so resizing is no longer required.
- If it is still missing, ask your coding agent to inspect the content script on that exact video page.

### The side panel does not open

- Confirm that you are on a standard `https://www.youtube.com/watch?...` page.
- At `chrome://extensions`, confirm YouTube Digest is enabled and click **Reload**.
- Refresh the YouTube tab after reloading the extension.
- Ask your coding agent to inspect the extension if the problem continues.

### YouTube Digest asks for setup

- Save your provider's key in **Settings**. After an upgrade, enter a new key for the configured endpoint.

### No transcript is found

- Confirm the video's YouTube player offers captions. Refresh the watch page after reloading the extension.
- For videos that require sign-in, confirm the video and captions are available to your current YouTube account.

### AI requests fail

- For `401` or `403`, check the key, endpoint, and account's model access.
- For `429`, check the rate limit and remaining quota on the configured platform.

Never share API keys, private transcripts, or personal notes in chats, screenshots, or logs.

## Checks for coding agents

Ask your coding agent to run these commands after changing the project:

```bash
npm test
npm run check
npm run package
```

The agent should also reload the unpacked extension in Chrome and test several real YouTube videos. Automated checks do not prove that live provider requests and YouTube interactions work.

## License

MIT. See [LICENSE](LICENSE).
