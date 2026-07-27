// ═══════════════════════════════════════════════════════════════════════════════
// Enterprise AI Interview Platform — LLM Provider (NVIDIA NIM Interface)
// ═══════════════════════════════════════════════════════════════════════════════

import { createServerFn } from "@tanstack/react-start";

const DEFAULT_NVIDIA_API_KEY =
  import.meta.env.VITE_NVIDIA_API_KEY ||
  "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";

export interface NvidiaRequestPayload {
  apiKey?: string;
  messages: any[];
  temperature?: number;
  maxTokens?: number;
}

export const fetchNvidiaServer = createServerFn({ method: "POST" })
  .validator((data: NvidiaRequestPayload) => data)
  .handler(async ({ data }) => {
    console.log("ENTER fetchNvidiaServer [NvidiaProvider]");
    const apiKey = data.apiKey || DEFAULT_NVIDIA_API_KEY;
    const { messages, temperature = 0.6, maxTokens = 400 } = data;

    const modelsToTry = [
      "nvidia/nemotron-3-ultra-550b-a55b",
      "meta/llama-3.1-70b-instruct",
      "mistralai/mistral-nemotron",
      "meta/llama-3.1-8b-instruct",
    ];

    let lastError: any = null;
    for (const model of modelsToTry) {
      console.log("================================");
      console.log("NVIDIA API CALLED via NIM Provider");
      console.log("Model:", model);
      console.log("Messages Count:", messages.length);
      console.log("================================");
      try {
        const response = await fetch("https://integrate.api.nvidia.com/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model,
            messages,
            temperature,
            top_p: 0.9,
            max_tokens: maxTokens,
          }),
          signal: AbortSignal.timeout(15000),
        });

        console.log("HTTP Status:", response.status);
        if (response.ok) {
          const resData = await response.json();
          const content = resData.choices?.[0]?.message?.content || "";
          if (content.trim()) {
            console.log("EXIT fetchNvidiaServer (Success with model:", model, ")");
            return content;
          }
        } else {
          lastError = await response.text();
          console.warn(
            `[NvidiaProvider] Model ${model} failed with status ${response.status}:`,
            lastError,
          );
        }
      } catch (err) {
        lastError = err;
        console.warn(`[NvidiaProvider] Timeout or network error on model ${model}:`, err);
      }
    }

    console.error("EXIT fetchNvidiaServer (All models in cascade failed)");
    throw new Error(
      `NVIDIA API Error: ${typeof lastError === "string" ? lastError : lastError?.message || "All models failed"}`,
    );
  });

export async function callLLM(
  apiKey: string,
  messages: any[],
  temperature = 0.6,
  maxTokens = 400,
): Promise<string> {
  return await fetchNvidiaServer({
    data: { apiKey: apiKey || DEFAULT_NVIDIA_API_KEY, messages, temperature, maxTokens },
  });
}
