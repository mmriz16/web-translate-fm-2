"use client";
import { useMemo, useState } from "react";
import { Entry } from "@/lib/types";

type Props = {
  entries: Entry[];
  onUpdate: (id: string, value: string) => void;
};

export default function EditableTable({ entries, onUpdate }: Props) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter(e => e.id.includes(q) || (e.keyText || "").toLowerCase().includes(q) || (e.strText || "").toLowerCase().includes(q));
  }, [entries, query]);

  return (
    <div className="w-full">
      <div className="flex gap-2 mb-3">
        <input className="w-full border rounded px-3 py-2" placeholder="Search by id, key or value" value={query} onChange={e => setQuery(e.target.value)} />
      </div>
      <div className="border rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-zinc-100 dark:bg-zinc-900">
            <tr>
              <th className="p-2 text-left">ID</th>
              <th className="p-2 text-left">Key</th>
              <th className="p-2 text-left">Value</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(e => (
              <tr key={e.id} className="border-t">
                <td className="p-2 align-top">{e.id}</td>
                <td className="p-2 align-top">{e.keyText}</td>
                <td className="p-2 align-top">
                  <input className="w-full border rounded px-2 py-1" value={e.strText || ""} onChange={ev => onUpdate(e.id, ev.target.value)} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

