// ═══════════════════════════════════════════════════════════════════════════════
// Enterprise AI Interview Platform — Speech & Text Processing Utilities
// ═══════════════════════════════════════════════════════════════════════════════

export function cleanSpokenText(text: string): string {
  if (!text) return "";
  return text
    .replace(/\*\*/g, "")
    .replace(/\*/g, "")
    .replace(/#{1,6}\s?/g, "")
    .replace(/`{1,3}.*?`{1,3}/gs, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\n\s*[-*+]\s+/g, ". ")
    .replace(/\n\s*\d+\.\s+/g, ". ")
    .replace(/\s+/g, " ")
    .trim();
}

export async function transcribeAudio(_audioBlob: Blob): Promise<string> {
  // Placeholder for future deepgram/whisper integration
  await new Promise((r) => setTimeout(r, 300));
  return "";
}
