"use client";
import { useState } from "react";
import { parseLTCFile } from "@/lib/parser/ltcParser";
import { Entry, ParseResult } from "@/lib/types";

type Props = {
  onParsed: (result: ParseResult) => void;
};

export default function UploadDropzone({ onParsed }: Props) {
  const [dragOver, setDragOver] = useState(false);
  const [progress, setProgress] = useState(0);

  function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    const file = files[0];
    parseLTCFile(file, c => setProgress(c)).then(onParsed);
  }

  return (
    <div className="w-full">
      <label className={`flex items-center justify-center border rounded-xl p-8 cursor-pointer transition ${dragOver ? "border-zinc-950" : "border-zinc-300"} dark:${dragOver ? "border-zinc-50" : "border-zinc-700"}`}
        onDragOver={e => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={e => { e.preventDefault(); setDragOver(false); handleFiles(e.dataTransfer.files); }}
      >
        <input type="file" accept=".ltf,.txt" className="hidden" onChange={e => handleFiles(e.target.files)} />
        <div className="text-center">
          <p className="text-lg">Drop `.ltf` file here or click to select</p>
          <p className="text-sm text-zinc-500">Progress lines: {progress}</p>
        </div>
      </label>
    </div>
  );
}
