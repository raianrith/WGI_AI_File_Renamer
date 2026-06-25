import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from "@google/generative-ai";
import { NextRequest, NextResponse } from "next/server";
import { parseResponse, fallbackHeuristic, SYSTEM_PROMPT } from "@/lib/gemini";
import type { ModelName } from "@/lib/types";

export const maxDuration = 60;
export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "your-gemini-api-key-here" || apiKey === "paste-your-api-key-here") {
    return NextResponse.json(
      { error: "Invalid GEMINI_API_KEY — set a real key in web/.env.local" },
      { status: 500 }
    );
  }

  try {
    const { imageBase64, mimeType, model } = await req.json();

    if (!imageBase64 || !mimeType) {
      return NextResponse.json({ error: "Missing image data" }, { status: 400 });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const geminiModel = genAI.getGenerativeModel({
      model: (model as ModelName) || "gemini-2.5-flash",
    });

    const result = await geminiModel.generateContent({
      contents: [
        {
          role: "user",
          parts: [
            { text: SYSTEM_PROMPT },
            { inlineData: { mimeType, data: imageBase64 } },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.2,
        topP: 0.9,
        topK: 20,
        maxOutputTokens: 800,
      },
      safetySettings: [
        { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_NONE },
        { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_NONE },
        { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_NONE },
        { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_NONE },
      ],
    });

    const response = result.response;
    const text = response.text();

    if (!text) {
      return NextResponse.json({ result: fallbackHeuristic() });
    }

    try {
      const parsed = parseResponse(text);
      return NextResponse.json({ result: parsed });
    } catch {
      return NextResponse.json({ result: fallbackHeuristic() });
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : "Analysis failed";
    return NextResponse.json({ error: message, result: fallbackHeuristic() }, { status: 500 });
  }
}
