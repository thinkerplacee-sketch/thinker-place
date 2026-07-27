// src/utils/fileParser.ts

export async function extractTextFromFile(file: File): Promise<string> {
  const fileType = file.name.split(".").pop()?.toLowerCase();
  let rawText = "";

  if (fileType === "pdf") {
    rawText = await extractTextFromPdf(file);
  } else if (fileType === "docx" || fileType === "doc") {
    rawText = await extractTextFromDocx(file);
  } else if (fileType === "txt") {
    rawText = await file.text();
  } else {
    throw new Error("Unsupported file format. Please upload PDF, DOCX, or TXT.");
  }

  return normalizeRawResumeText(rawText);
}

function normalizeRawResumeText(text: string): string {
  return text
    .replace(/[\u200B-\u200D\uFEFF]/g, "") // Remove zero-width spaces
    .replace(/\uFB01/g, "fi") // Replace ligatures
    .replace(/\uFB02/g, "fl")
    .replace(/\uFB03/g, "ffi")
    .replace(/\uFB04/g, "ffl")
    .replace(/[•●▪■◆★◦➢]/g, " - ") // Standardize bullet points
    .replace(/[ \t]+/g, " ") // Normalize spaces
    .replace(/\n\s*\n\s*\n+/g, "\n\n") // Max 2 consecutive newlines
    .trim();
}

async function extractTextFromPdf(file: File): Promise<string> {
  try {
    const pdfjsLib = await import("pdfjs-dist");

    // Safely set workerSrc with web/CDN fallback
    try {
      const pdfWorkerUrl = await import("pdfjs-dist/build/pdf.worker.min.mjs?url");
      pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl.default;
    } catch {
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version || "4.0.379"}/pdf.worker.min.mjs`;
    }

    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) });
    const pdf = await loadingTask.promise;
    let fullText = "";

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();

      const items = (textContent.items as any[]).filter((item: any) => item.str && item.str.trim());
      if (items.length === 0) continue;

      // Detect page width and potential two-column layout
      const viewport = page.getViewport({ scale: 1 });
      const pageWidth = viewport.width;
      const pageMidpoint = pageWidth * 0.4; // Sidebar typically occupies < 40% of page width

      // Classify items into left column (sidebar) and right column (main)
      const leftItems: any[] = [];
      const rightItems: any[] = [];

      for (const item of items) {
        const x = item.transform[4]; // X position
        if (x < pageMidpoint) {
          leftItems.push(item);
        } else {
          rightItems.push(item);
        }
      }

      // Check if this is truly a two-column layout (both columns have substantial content)
      const isTwoColumn = leftItems.length > 5 && rightItems.length > 5;

      const reconstructColumn = (colItems: any[]): string => {
        // Group items by Y coordinate (tolerance of 5 units)
        const yGroups: Record<string, any[]> = {};
        for (const item of colItems) {
          const y = Math.round(item.transform[5]);
          const key = Object.keys(yGroups).find((k) => Math.abs(parseInt(k) - y) < 5);
          if (key) {
            yGroups[key].push(item);
          } else {
            yGroups[y] = [item];
          }
        }
        // Sort by Y descending (top to bottom on page)
        const sortedKeys = Object.keys(yGroups).sort((a, b) => parseInt(b) - parseInt(a));
        const lines: string[] = [];
        for (const yKey of sortedKeys) {
          const lineItems = yGroups[yKey].sort((a: any, b: any) => a.transform[4] - b.transform[4]);
          const lineText = lineItems
            .map((item: any) => item.str)
            .join(" ")
            .trim();
          if (lineText) lines.push(lineText);
        }
        return lines.join("\n");
      };

      if (isTwoColumn) {
        // For two-column layouts: extract right (main) column first, then left (sidebar)
        // This prevents sidebar text from being interleaved with main content
        const mainText = reconstructColumn(rightItems);
        const sidebarText = reconstructColumn(leftItems);
        fullText += mainText + "\n\n--- SIDEBAR ---\n" + sidebarText + "\n";
      } else {
        // Single-column layout: reconstruct normally
        fullText += reconstructColumn(items) + "\n";
      }
    }

    if (fullText.trim().length > 0) {
      return fullText;
    }
  } catch (error) {
    console.warn(
      "Primary PDF.js parsing encountered warning/error, attempting stream fallback:",
      error,
    );
  }

  // Fallback: Extract raw text streams directly from PDF binary data if PDF.js is restricted or worker fails
  try {
    const arrayBuffer = await file.arrayBuffer();
    const decoder = new TextDecoder("latin1");
    const rawStr = decoder.decode(arrayBuffer);

    // Extract strings inside PDF parenthesis operators like (John Doe) Tj or (Software Engineer) Tj
    const matches = Array.from(rawStr.matchAll(/\(([^()]{2,120})\)\s*T[jJ]/g));
    if (matches.length > 0) {
      const extracted = matches.map((m) => m[1]).join(" ");
      if (extracted.trim().length > 10) {
        return extracted;
      }
    }

    // Secondary fallback: extract readable printable text blocks
    const printableMatches = rawStr.match(/[A-Za-z0-9\s.,@+()-]{4,}/g);
    if (printableMatches && printableMatches.length > 0) {
      return printableMatches.join("\n");
    }
  } catch (fallbackErr) {
    console.error("Stream fallback error:", fallbackErr);
  }

  throw new Error("Could not extract text from PDF. Ensure it is a text-based PDF.");
}

async function extractTextFromDocx(file: File): Promise<string> {
  try {
    // Dynamically import mammoth to avoid top-level Node.js global issues in browser
    const mammoth = (await import("mammoth")).default;

    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    return result.value;
  } catch (error) {
    console.error("Error parsing DOCX:", error);
    throw new Error("Could not extract text from Word document.");
  }
}
