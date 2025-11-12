"use client";
type Props = {
  total: number;
  translated: number;
  failed: number;
};

export default function ProgressCard({ total, translated, failed }: Props) {
  const percent = total ? Math.round((translated / total) * 100) : 0;
  return (
    <div className="w-full border rounded-xl p-4">
      <div className="flex items-center justify-between">
        <div className="text-sm">{translated} / {total} translated</div>
        <div className="text-sm text-red-600">{failed} failed</div>
      </div>
      <div className="mt-2 h-2 bg-zinc-200 rounded">
        <div className="h-2 bg-zinc-900 rounded" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

