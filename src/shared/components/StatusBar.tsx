// Shows a running copy while you are on another page.
import { progressOf } from '../lib/format';
import type { Job } from '../types';

export function StatusBar({ job, onOpen }: { job: Job | null; onOpen(): void }) {
  const { percent } = progressOf(job);

  return (
    <button onClick={onOpen} className="card mx-3 mb-3 flex shrink-0 cursor-pointer items-center gap-4 px-4 py-3 text-left hover:bg-zinc-50">
      <span className="text-sm font-medium">Copying…</span>
      <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-zinc-100">
        <span className="block h-full rounded-full bg-blue-600 transition-[width]" style={{ width: `${percent}%` }} />
      </span>
      <span className="text-sm tabular-nums">{percent}%</span>
    </button>
  );
}
