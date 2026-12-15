import { Gauge, HardDrive, Hourglass, Timer, TriangleAlert } from 'lucide-react';
import { clock, progressOf, size } from '../../../shared/lib/format';
import type { Job } from '../../../shared/types';

export function DetailsPanel({ job }: { job: Job | null }) {
  const { seconds, speed, left, active } = progressOf(job);
  const failed = job?.errors.length ?? 0;
  const counts = [
    { label: 'Total', value: job?.totalFiles ?? 0, color: 'text-zinc-800' },
    { label: 'Copied', value: job ? job.doneFiles - job.skippedFiles : 0, color: 'text-emerald-600' },
    { label: 'Skipped', value: job?.skippedFiles ?? 0, color: 'text-zinc-500' },
    { label: 'Failed', value: failed, color: failed ? 'text-red-600' : 'text-zinc-500' },
  ];
  const stats = [
    { Icon: HardDrive, label: 'Size copied', value: job ? size(job.doneBytes) : '-' },
    { Icon: Gauge, label: 'Speed', value: job ? `${size(speed)}/s` : '-' },
    { Icon: Timer, label: 'Time passed', value: job ? clock(seconds) : '-' },
    { Icon: Hourglass, label: 'Time left', value: active ? clock(left) : '-' },
  ];

  return (
    <aside className="card hidden w-56 shrink-0 overflow-auto p-4 lg:block">
      <h2 className="text-sm font-semibold">Details</h2>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {counts.map(({ label, value, color }) => (
          <div key={label} className="rounded-lg bg-zinc-50 px-3 py-2">
            <p className="text-xs text-zinc-500">{label}</p>
            <p className={`text-lg font-semibold tabular-nums ${color}`}>{value}</p>
          </div>
        ))}
      </div>
      <dl className="mt-4 space-y-3">
        {stats.map(({ Icon, label, value }) => (
          <div key={label} className="flex items-center gap-3">
            <Icon className="size-4 text-zinc-400" />
            <dt className="text-xs text-zinc-500">{label}</dt>
            <dd className="ml-auto text-sm font-medium tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      {failed > 0 && (
        <div className="mt-4 rounded-lg bg-red-50 p-3 text-xs text-red-700 select-text">
          <p className="flex items-center gap-1.5 font-semibold"><TriangleAlert className="size-3.5" /> Errors</p>
          {job!.errors.map((error) => <p key={error} className="mt-1 break-words">{error}</p>)}
        </div>
      )}
    </aside>
  );
}
