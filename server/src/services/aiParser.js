import fs from "fs/promises";
import { parsedBillSchema } from "../validators/billValidator.js";

const REQUEST_TIMEOUT_MS = 60_000; // 60 seconds
const DEFAULT_MODEL = "gemini-2.5-flash";

const EXTRACTION_PROMPT = `You are reading a Pakistani electricity utility bill (typically K-Electric).
Extract the bill information and return ONLY a single valid JSON object matching this exact structure (no extra text, no markdown code fences):

{
  "company": string,
  "customerName": string|null,
  "accountNumber": string|null,
  "billingMonth": "YYYY-MM"|null,
  "issueDate": "YYYY-MM-DD"|null,
  "dueDate": "YYYY-MM-DD"|null,
  "unitsConsumed": number|null,
  "previousReading": number|null,
  "currentReading": number|null,
  "charges": [ { "label": string, "amount": number } ],
  "taxes": [ { "label": string, "amount": number } ],
  "totalAmount": number|null,
  "amountAfterDueDate": number|null,
  "confidence": "high"|"medium"|"low",
  "warnings": [string]
}

Strict rules:
1. Never guess or invent values. If a value is unreadable, blurry, cut off, or missing, set it to null and add a short clear note in "warnings".
2. All numbers must be plain JSON numbers with NO commas, NO quotes, and NO currency symbols (for example 12450.5, NOT "Rs. 12,450.50").
3. If the image or PDF is not a utility bill, set "company" to "Unknown", numeric/date/text fields to null, arrays to [], "confidence" to "low", and explain in "warnings" that this does not appear to be an electricity bill.
4. Return ONLY the JSON object.`;

const createHttpError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

/**
 * Strips optional ```json ... ``` markdown fences before JSON.parse.
 */
const stripCodeFences = (rawText) =>
  rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();

/**
 * Safely parses and validates raw model text against parsedBillSchema.
 */
const parseAndValidate = (rawText) => {
  const cleaned = stripCodeFences(rawText);
  const parsedJson = JSON.parse(cleaned);
  return parsedBillSchema.parse(parsedJson);
};

/**
 * Reads a bill image/PDF from disk and extracts structured data using Gemini Vision.
 * Retries once if JSON parsing or Zod validation fails.
 */
export const parseBill = async (filePath, mimeType) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw createHttpError(
      "Server configuration error: GEMINI_API_KEY is missing in .env.",
      500
    );
  }

  const model = process.env.GEMINI_MODEL || DEFAULT_MODEL;
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const fileBuffer = await fs.readFile(filePath);
  const base64Data = fileBuffer.toString("base64");

  const attemptExtraction = async (isRetry = false) => {
    const promptText = isRetry
      ? `${EXTRACTION_PROMPT}\n\nIMPORTANT: Your previous response was not valid JSON matching the exact schema. Return ONLY the valid raw JSON object.`
      : EXTRACTION_PROMPT;

    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [
              {
                inline_data: {
                  mime_type: mimeType,
                  data: base64Data,
                },
              },
              { text: promptText },
            ],
          },
        ],
        generationConfig: {
          temperature: 0,
          responseMimeType: "application/json",
        },
      }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const apiMessage = data?.error?.message || "Unknown Gemini API error";
      console.error("Gemini API error:", response.status, apiMessage);

      if (response.status === 400 && /api key/i.test(apiMessage)) {
        throw createHttpError(
          "AI service authentication failed. Please check GEMINI_API_KEY.",
          502
        );
      }
      if (response.status === 401 || response.status === 403) {
        throw createHttpError(
          "AI service authentication failed. Please check GEMINI_API_KEY.",
          502
        );
      }
      if (response.status === 404) {
        throw createHttpError(
          "Configured GEMINI_MODEL was not found. Please check GEMINI_MODEL in .env.",
          502
        );
      }
      if (response.status === 429) {
        throw createHttpError(
          "AI service rate limit reached. Please wait a minute and try again.",
          429
        );
      }
      throw createHttpError(
        "Failed to parse bill using AI service. Please try again.",
        502
      );
    }

    const rawText =
      data?.candidates?.[0]?.content?.parts
        ?.map((part) => part.text || "")
        .join("") || "";

    if (!rawText) {
      throw new Error("Model returned an empty response.");
    }

    return parseAndValidate(rawText);
  };

  try {
    try {
      return await attemptExtraction(false);
    } catch (firstErr) {
      // Only retry on JSON parse / schema validation issues
      if (firstErr?.statusCode || firstErr?.name === "TimeoutError") {
        throw firstErr;
      }
      return await attemptExtraction(true);
    }
  } catch (err) {
    if (err?.name === "TimeoutError" || err?.name === "AbortError") {
      throw createHttpError(
        "AI parsing timed out. Please try again with a clearer image.",
        504
      );
    }
    if (err?.name === "SyntaxError" || err?.name === "ZodError") {
      throw createHttpError(
        "AI could not extract valid structured data from this file. Please try a clearer image.",
        422
      );
    }
    if (err?.statusCode) {
      throw err;
    }
    throw createHttpError(
      "Failed to parse bill using AI service. Please try again.",
      502
    );
  }
};