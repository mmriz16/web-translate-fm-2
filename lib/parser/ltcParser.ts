import { Entry, ParseResult } from "../types";

const keyRegex = /^KEY-(\d+):\s*(.*?)(?:\[COMMENT\s*(.*?)\])?\s*$/;
const strRegex = /^STR-1:\s*(.*?)(?:\[COMMENT\s*(.*?)\])?\s*$/;
const placeholderRegex = /\[%[^\]]+\]/g;

function extractPlaceholders(text: string): string[] {
  const m = text.match(placeholderRegex);
  return m ? Array.from(new Set(m)) : [];
}

export async function parseLTCFile(file: File, onProgress?: (count: number) => void): Promise<ParseResult> {
  const decoder = new TextDecoder();
  const reader = file.stream().getReader();
  let buffered = "";
  let lineIndex = 0;
  const headers: string[] = [];
  const entries: Entry[] = [];
  let pendingKey: { id: string; raw: string; text: string; comment: string | null } | null = null;

  while (true) {
    const { done, value } = await reader.read();
    if (done) {
      if (buffered.length > 0) {
        processLine(buffered);
      }
      break;
    }
    buffered += decoder.decode(value, { stream: true });
    let eolIndex;
    while ((eolIndex = buffered.indexOf("\n")) >= 0) {
      const line = buffered.slice(0, eolIndex).replace(/\r$/, "");
      buffered = buffered.slice(eolIndex + 1);
      processLine(line);
    }
  }

  function processLine(line: string) {
    const keyMatch = line.match(keyRegex);
    if (keyMatch) {
      const id = keyMatch[1];
      const keyText = keyMatch[2] || "";
      const comment = keyMatch[3] || null;
      pendingKey = { id, raw: line, text: keyText, comment };
      lineIndex++;
      if (onProgress) onProgress(lineIndex);
      return;
    }
    const strMatch = line.match(strRegex);
    if (strMatch) {
      const strText = strMatch[1] || "";
      const comment = strMatch[2] || null;
      if (pendingKey) {
        const placeholders = extractPlaceholders(pendingKey.text + " " + strText);
        entries.push({
          id: pendingKey.id,
          keyRaw: pendingKey.raw,
          strRaw: line,
          keyText: pendingKey.text,
          strText,
          comment: pendingKey.comment || comment,
          placeholders,
        });
        pendingKey = null;
      } else {
        entries.push({
          id: `str-${entries.length}`,
          keyRaw: "",
          strRaw: line,
          keyText: "",
          strText,
          comment,
          placeholders: extractPlaceholders(strText),
        });
      }
      lineIndex++;
      if (onProgress) onProgress(lineIndex);
      return;
    }
    if (/^(LANGNAME:|GENDERS:|BASESTRINGS:|#)/.test(line) || line.trim().length === 0) {
      headers.push(line);
      lineIndex++;
      if (onProgress) onProgress(lineIndex);
      return;
    }
    lineIndex++;
    if (onProgress) onProgress(lineIndex);
  }

  return { headers, entries, totalLines: lineIndex };
}

