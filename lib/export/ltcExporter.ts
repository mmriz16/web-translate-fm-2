import { Entry } from "../types";

export function buildLTC(headers: string[], entries: Entry[], langName?: string): string {
  const out: string[] = [];
  let hasLangname = false;
  for (const h of headers) {
    if (h.startsWith("LANGNAME:")) {
      hasLangname = true;
      out.push(langName ? `LANGNAME: ${langName}` : h);
    } else {
      out.push(h);
    }
  }
  if (!hasLangname && langName) out.unshift(`# Language Text File Generated for Football Manager`, `LANGNAME: ${langName}`);
  for (const e of entries) {
    if (e.keyRaw) out.push(e.keyRaw);
    const comment = e.comment ? `[COMMENT ${e.comment}]` : "";
    const strVal = e.strText ? e.strText : "";
    out.push(`STR-1: ${strVal}${comment ? comment : ""}`);
  }
  return out.join("\n");
}

export function downloadTextFile(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

