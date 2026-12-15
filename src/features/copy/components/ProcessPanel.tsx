// Shows which step the copy is on, the whole progress and the current file.
import { Check, LoaderCircle } from 'lucide-react';
import { progressOf, size } from '../../../shared/lib/format';
import type { Job } from '../../../shared/types';

const steps = ['Read folder', 'Copy files', 'Finished'];

function Bar({ percent, color }: { percent: number; color: string }) {
  return (
    <div className="h-2 overflow-hidden rounded-full bg-zinc-100">
      <div className={`h-full rounded-full transition-[width] ${color}`} style={{ width: `${percent}%` }} />
    </div>
  );
}

export function ProcessPanel({ job, busy }: { job: Job | null; busy: boolean }) {
  const { percent, active } = progressOf(job);
  // 0 = reading, 1 = copying, 3 = all done, -1 = not started
  const step = job ? (active ? 1 : 3) : busy ? 0 : -1;
  const filePercent = job?.currentSize ? Math.min(Math.floor((job.currentBytes / job.currentSize) * 100), 100) : 0;

  return (
    <div className="mx-3 mb-2 shrink-0 rounded-xl border border-zinc-200 p-3">
      <ol className="flex items-center gap-2 text-xs">
        {steps.map((label, index) => (
          <li key={label} className={`flex flex-1 items-center gap-2 last:flex-none ${index <= step ? 'text-zinc-800' : 'text-zinc-400'}`}>
            <span className={`grid size-5 shrink-0 place-items-center rounded-full ${index < step ? 'bg-emerald-500 text-white' : index === step ? 'bg-blue-600 text-white' : 'bg-zinc-100'}`}>
              {index < step ? <Check className="size-3" /> : index === step ? <LoaderCircle className="size-3 animate-spin" /> : index + 1}
            </span>
            {label}
            {index < steps.length - 1 && <span className={`h-px flex-1 ${index < step ? 'bg-emerald-500' : 'bg-zinc-200'}`} />}
          </li>
        ))}
      </ol>
      <div className="mt-3 flex justify-between text-xs">
        <span className="font-medium">All files</span>
        <span className="text-zinc-500 tabular-nums">{job ? `${size(job.doneBytes)} of ${size(job.totalBytes)} · ` : ''}{percent}%</span>
      </div>
      <div className="mt-1"><Bar percent={percent} color="bg-blue-600" /></div>
      {active && job?.currentFile && (
        <>
          <div className="mt-2 flex justify-between gap-3 text-xs">
            <span className="truncate">{job.currentFile}</span>
            <span className="shrink-0 text-zinc-500 tabular-nums">{size(job.currentBytes)} of {size(job.currentSize)} · {filePercent}%</span>
          </div>
          <div className="mt-1"><Bar percent={filePercent} color="bg-emerald-500" /></div>
        </>
      )}
    </div>
  );
}
