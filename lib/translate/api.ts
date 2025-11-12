export async function translateBatch(entries: Array<{ id: string; text: string; placeholders: string[] }>, targetLang: string) {
  const res = await fetch("/api/translate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ entries, targetLang }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || "Translation API error");
  }
  const json = await res.json();
  return json.translations as Array<{ id: string; text: string }>;
}
