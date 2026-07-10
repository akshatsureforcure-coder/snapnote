import Anthropic from "@anthropic-ai/sdk";

// Optional for now — if ANTHROPIC_API_KEY isn't set, categorizeImage()
// below just skips the AI call and falls back to "Other" so the rest of
// the app (auth, upload, storage) works without it. Add the key to .env
// whenever you're ready to turn on real categorization — no other code
// changes needed.
const apiKey = process.env.ANTHROPIC_API_KEY;
export const anthropic = apiKey ? new Anthropic({ apiKey }) : null;

// Keep this list in sync with schema.sql if you add a CHECK constraint there.
export const CATEGORIES = [
  "Food",
  "Screenshot/UI",
  "Document/Receipt",
  "Nature/Outdoors",
  "People",
  "Product/Object",
  "Fabric/Pattern",
  "Text/Quote",
  "Meme",
  "Other",
];

/**
 * Sends an image to Claude and returns 1-2 category tags with confidence.
 * Never throws — falls back to a single "Other" tag so a failed AI call
 * never blocks saving the entry itself.
 */
export async function categorizeImage(base64, mimeType) {
  if (!anthropic) {
    return [{ label: "Other", confidence: 0 }];
  }

  try {
    const response = await anthropic.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 300,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: { type: "base64", media_type: mimeType, data: base64 },
            },
            {
              type: "text",
              text:
                `Classify this image into 1-2 categories from this exact list: ${CATEGORIES.join(", ")}.\n` +
                `Return ONLY valid JSON, no other text, no markdown fences, in this exact shape:\n` +
                `{"tags": [{"label": "Category", "confidence": 0.9}]}`,
            },
          ],
        },
      ],
    });

    const textBlock = response.content.find((b) => b.type === "text");
    const raw = textBlock?.text ?? "{}";
    const cleaned = raw.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(cleaned);

    if (Array.isArray(parsed.tags) && parsed.tags.length > 0) {
      return parsed.tags;
    }
  } catch (err) {
    console.error("AI tagging failed:", err.message);
  }

  return [{ label: "Other", confidence: 0 }];
}
