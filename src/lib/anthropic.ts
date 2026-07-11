import type { AnalyzeResult } from "./types";

// Haiku keeps this near-zero cost since it runs once per capture.
// Bump to "claude-sonnet-5" in your .env-driven config if you want
// richer captions and don't mind the extra cost.
const MODEL = "claude-haiku-4-5-20251001";

interface AnalyzeParams {
  base64: string;
  mediaType: string; // e.g. "image/jpeg"
  existingCategories: string[];
}

export async function analyzeImage({
  base64,
  mediaType,
  existingCategories,
}: AnalyzeParams): Promise<AnalyzeResult> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error("ANTHROPIC_API_KEY is not set");
  }

  const categoryHint =
    existingCategories.length > 0
      ? `The user already has these categories: ${existingCategories
          .map((c) => `"${c}"`)
          .join(", ")}. Reuse one of these if it genuinely fits. Only propose a new category name if none of them fit well.`
      : "The user has no categories yet — propose a short, sensible one.";

  const systemPrompt = `You look at a single photo or screenshot and help a personal journaling app organize it.

Return ONLY a JSON object, no preamble, no markdown fences, matching exactly this shape:
{"caption": string, "category": string, "source": "photo" | "screenshot"}

Rules:
- "caption": a short, specific, human-sounding sentence (max ~12 words) capturing WHAT is shown and a plausible reason someone would save it. Not a generic description — write it the way a person jotting a quick note to their future self would.
- "category": a short 1-2 word tag (Title Case), e.g. "Recipes", "Receipts", "Inspo", "Work", "Travel". ${categoryHint}
- "source": "screenshot" if this looks like a UI screenshot (app interface, website, chat, text on a plain/device background), otherwise "photo" for a real-world camera photo.`;

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 300,
      system: systemPrompt,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: { type: "base64", media_type: mediaType, data: base64 },
            },
            {
              type: "text",
              text: "Analyze this image and return the JSON object.",
            },
          ],
        },
      ],
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Anthropic API error (${response.status}): ${errText}`);
  }

  const data = await response.json();
  const textBlock = data.content?.find((b: { type: string }) => b.type === "text");
  const raw: string = textBlock?.text ?? "{}";

  const cleaned = raw.replace(/```json|```/g, "").trim();

  try {
    const parsed = JSON.parse(cleaned);
    return {
      caption: parsed.caption ?? "",
      category: parsed.category ?? "Uncategorized",
      source: parsed.source === "screenshot" ? "screenshot" : "photo",
    };
  } catch {
    return { caption: "", category: "Uncategorized", source: "photo" };
  }
}
