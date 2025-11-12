import { NextRequest } from "next/server";
import OpenAI from "openai";

export const runtime = "nodejs";

type Item = { id: string; text: string; placeholders: string[] };

export async function POST(req: NextRequest) {
  const body = await req.json();
  const items: Item[] = body?.entries || [];
  const targetLang: string = body?.targetLang || "Bahasa Indonesia";
  const apiKey = process.env.OPENAI_API_KEY || process.env.EMERGENT_LLM_KEY;
  if (!apiKey) {
    return new Response(JSON.stringify({ error: "Missing API key" }), { status: 500 });
  }
  const client = new OpenAI({ apiKey });
  const model = process.env.TRANSLATION_MODEL || "gpt-4o-mini";

  const instructions = `Translate Football Manager strings to ${targetLang}. Preserve placeholders like [%nation#1] exactly. Do not add or remove placeholders. Return a JSON object where keys are the input ids and values are the translated strings. No extra text.`;
  const payload = items.map(i => ({ id: i.id, text: i.text, placeholders: i.placeholders }));

  try {
    const completion = await client.chat.completions.create({
      model,
      temperature: 0,
      messages: [
        { role: "system", content: instructions },
        { role: "user", content: JSON.stringify({ items: payload }) },
      ],
    });
    const raw = completion.choices[0]?.message?.content?.trim() || "{}";
    const cleaned = raw.replace(/^```json\s*/i, "").replace(/```\s*$/i, "");
    const data = JSON.parse(cleaned);
    const translations: { id: string; text: string }[] = items.map(i => ({ id: i.id, text: data[i.id] || i.text }));
    const validated = translations.map(t => {
      const original = items.find(i => i.id === t.id)!;
      const ok = original.placeholders.every(ph => t.text.includes(ph));
      return ok ? t : { id: t.id, text: original.text };
    });
    return Response.json({ translations: validated });
  } catch (e: any) {
    const msg = typeof e?.message === "string" ? e.message : "Translation failed";
    return new Response(JSON.stringify({ error: msg }), { status: 500 });
  }
}
