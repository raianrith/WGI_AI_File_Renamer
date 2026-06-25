import type { AnalysisResult, ModelName } from "./types";

const SYSTEM_PROMPT = `Analyze this image and create a descriptive kebab-case filename (max 60 chars).
For screenshots/diagrams: describe what they show (e.g., "chat-conversation-code-example").
For photos: describe the subject (e.g., "cat-portrait-dark-background").
Return ONLY this JSON (no markdown):
{"proposed_filename":"descriptive-name","reasons":"brief description","semantic_tags":["tag1","tag2"],"confidence":0.8}`;

function validateSchema(data: Record<string, unknown>): AnalysisResult {
  return {
    proposed_filename: String(data.proposed_filename ?? "unnamed-photo"),
    reasons: String(data.reasons ?? "No description available"),
    semantic_tags: Array.isArray(data.semantic_tags) ? data.semantic_tags.map(String) : [],
    confidence: Math.max(0, Math.min(1, Number(data.confidence) || 0.5)),
  };
}

function parseResponse(text: string): AnalysisResult {
  let cleaned = text.trim();
  if (cleaned.includes("```")) {
    cleaned = cleaned.replace(/```json?\n?/g, "").replace(/```/g, "").trim();
  }
  if (!cleaned.startsWith("{")) {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) cleaned = match[0];
    else throw new Error("No valid JSON in response");
  }
  if (!cleaned.endsWith("}")) {
    const match = cleaned.match(/"proposed_filename":\s*"([^"]*)/);
    if (match) {
      cleaned = JSON.stringify({
        proposed_filename: match[1],
        reasons: "Partial response",
        semantic_tags: ["photo"],
        confidence: 0.7,
      });
    }
  }
  return validateSchema(JSON.parse(cleaned));
}

function fallbackHeuristic(): AnalysisResult {
  return {
    proposed_filename: "unnamed-photo",
    reasons: "Fallback: Could not analyze",
    semantic_tags: ["photo"],
    confidence: 0.1,
  };
}

export async function analyzeImage(
  imageBase64: string,
  mimeType: string,
  model: ModelName
): Promise<{ result: AnalysisResult; latency: number }> {
  const start = performance.now();

  const res = await fetch("/api/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ imageBase64, mimeType, model }),
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    if (data.result) {
      return { result: data.result, latency: performance.now() - start };
    }
    throw new Error(data.error ?? `API error ${res.status}`);
  }

  return { result: data.result, latency: performance.now() - start };
}

export { SYSTEM_PROMPT, parseResponse, validateSchema, fallbackHeuristic };
