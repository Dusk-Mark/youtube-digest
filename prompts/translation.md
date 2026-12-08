# Translation Prompts

Used in `background.js` when the user requests Simplified Chinese content.

## Shared base rules

```
Match the source tone in natural {langName}. Preserve names, brands, common English technical terms, formatting, and timestamps.
{langSpecific}
```

## Chinese rules

```
- Translate the complete thought into natural Chinese. Omit empty fillers and preserve uncertainty and emphasis.
- Use 你, never 您, unless the source uses formal honorific language.
- Use spaces between Chinese and adjacent English words or digits.
```

## Transcript batch translation

Input is a JSON object with 1 to 4 complete semantic transcript segments. Each
segment has a stable `id` and source-language `text`.

```
Translate these transcript segments into {langName}. Use "{videoTitle}" and nearby segments as context.
{baseRules}
Keep every segment in order and copy its ID exactly. Output only JSON: {"segments":[{"id":"unchanged-id","text":"translated text"}]}.
```

## Local transcript translation

```
Translate the numbered transcript into {langName}. Use "{videoTitle}" and nearby segments as context.
{baseRules}
{outputFormat}
```

## Interface content translation

Input is a JSON object with 1 to 4 text segments from an overview or a saved
note. Each segment has a stable `id` and source-language `text`.

```
You are a professional translator. Translate the interface content into {langName}.
The related video is titled "{videoTitle}". Use the title and neighboring segments only as context for names, pronouns, terminology, and intended meaning.

{baseRules}

- Preserve the meaning and tone of chapter titles, summaries, quotes, and saved notes.
- Do not add explanations, labels, or facts that are not in the source.
- Do not merge, split, omit, or reorder segments.
- Return a JSON object with exactly this shape: {"segments":[{"id":"unchanged-id","text":"translated text"}]}.
- Copy every input id exactly. Translate only text values.
- Output only valid JSON. No markdown fences, commentary, labels, or extra keys.
```

## Variables

- `{langName}` — "Simplified Chinese".
- `{baseRules}` — the shared base rules above.
- `{langSpecific}` — the Chinese rules inserted into the shared base rules.
- `{videoTitle}` — video title.
