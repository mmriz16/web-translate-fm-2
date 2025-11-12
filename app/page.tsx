"use client";
import { useState } from "react";
import UploadDropzone from "./components/UploadDropzone";
import EditableTable from "./components/EditableTable";
import ProgressCard from "./components/ProgressCard";
import { Entry, ParseResult } from "@/lib/types";
import { buildLTC, downloadTextFile } from "@/lib/export/ltcExporter";
import { translateBatch } from "@/lib/translate/api";
import { tier1Config } from "@/lib/translate/config";
import { runTranslateQueue } from "@/lib/translate/queue";

export default function Home() {
  const [headers, setHeaders] = useState<string[]>([]);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [translatedCount, setTranslatedCount] = useState(0);
  const [failedCount, setFailedCount] = useState(0);
  const [langName, setLangName] = useState("Bahasa Indonesia");
  const [translating, setTranslating] = useState(false);
  const [paused, setPaused] = useState(false);

  function handleParsed(res: ParseResult) {
    setHeaders(res.headers);
    setEntries(res.entries);
    setTranslatedCount(res.entries.filter(e => e.strText && e.strText.length > 0).length);
  }

  function handleUpdate(id: string, value: string) {
    setEntries(prev => {
      const next = prev.map(e => (e.id === id ? { ...e, strText: value } : e));
      setTranslatedCount(next.filter(e => e.strText && e.strText.length > 0).length);
      return next;
    });
  }

  function handleExport() {
    const content = buildLTC(headers, entries, langName);
    downloadTextFile("translated.ltf", content);
  }

  async function handleTranslateAll() {
    if (translating) return;
    setTranslating(true);
    setPaused(false);
    try {
      await runTranslateQueue(
        entries,
        langName,
        tier1Config,
        () => paused,
        list => {
          setEntries(prev => prev.map(e => {
            const t = list.find(x => x.id === e.id);
            if (!t) return e;
            return { ...e, strText: t.text };
          }));
          setTranslatedCount(prev => prev + list.length);
        },
        count => setFailedCount(prev => prev + count)
      );
    } finally {
      setTranslating(false);
    }
  }

  return (
    <div className="flex min-h-screen items-start justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex w-full max-w-5xl flex-col gap-6 py-10 px-6">
        <h1 className="text-2xl font-semibold">FM26 Language Translator</h1>
        <div className="flex gap-3 items-center">
          <input className="border rounded px-3 py-2" value={langName} onChange={e => setLangName(e.target.value)} />
          <button className="rounded px-3 py-2 bg-zinc-900 text-white" onClick={handleExport}>Export .ltf</button>
          <button className="rounded px-3 py-2 bg-zinc-700 text-white disabled:opacity-50" disabled={translating || entries.length === 0} onClick={handleTranslateAll}>{translating ? "Translating..." : "Translate All"}</button>
          <button className="rounded px-3 py-2 bg-zinc-500 text-white disabled:opacity-50" disabled={!translating} onClick={() => setPaused(true)}>Pause</button>
          <button className="rounded px-3 py-2 bg-zinc-500 text-white disabled:opacity-50" disabled={!translating} onClick={() => setPaused(false)}>Resume</button>
        </div>
        <UploadDropzone onParsed={handleParsed} />
        <ProgressCard total={entries.length} translated={translatedCount} failed={failedCount} />
        <EditableTable entries={entries} onUpdate={handleUpdate} />
      </main>
    </div>
  );
}
