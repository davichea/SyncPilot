import { Folder, History, Plus } from 'lucide-react';
import { folderName } from '../../../shared/lib/format';
import type { HistoryItem } from '../../../shared/types';

const colors = ['from-pink-400 to-orange-300', 'from-violet-500 to-indigo-400', 'from-teal-400 to-sky-400', 'from-zinc-700 to-zinc-500'];

interface Props {
  history: HistoryItem[];
  source: string;
  destination: string;
  disabled: boolean;
  onPick(source: string, destination: string): void;
}

export function RecentList({ history, source, destination, disabled, onPick }: Props) {
  // Each pair of folders appears once.
  const recent = [...new Map(history.map((item) => [`${item.source}|${item.destination}`, item])).values()];

  return (
    <aside className="card flex w-52 shrink-0 flex-col p-2">
      <div className="flex items-center gap-2 px-2 py-2 text-sm text-zinc-500">
        <History className="size-4" /> Recent
        <button aria-label="New copy" title="New copy" disabled={disabled} onClick={() => onPick('', '')}
          className="ml-auto cursor-pointer rounded-md p-1 hover:bg-zinc-100 disabled:opacity-40">
          <Plus className="size-4" />
        </button>
      </div>
      <div className="min-h-0 flex-1 space-y-1 overflow-auto">
        {recent.length === 0 && <p className="px-2 text-xs text-zinc-500">Your copies appear here.</p>}
        {recent.map((item, index) => (
          <button key={item.id} disabled={disabled} onClick={() => onPick(item.source, item.destination)}
            title={`${item.source} → ${item.destination}`}
            className={`flex w-full cursor-pointer items-center gap-3 rounded-xl p-2 text-left transition hover:bg-zinc-100 ${item.source === source && item.destination === destination ? 'bg-zinc-100' : ''}`}>
            <span className={`grid size-10 shrink-0 place-items-center rounded-lg bg-gradient-to-br text-white ${colors[index % colors.length]}`}>
              <Folder className="size-5" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium">{folderName(item.source)}</span>
              <span className="block truncate text-xs text-zinc-500">to {folderName(item.destination)}</span>
            </span>
          </button>
        ))}
      </div>
    </aside>
  );
}
