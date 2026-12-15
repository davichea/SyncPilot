import { Check, File, SkipForward, X } from 'lucide-react';
import { size } from '../../../shared/lib/format';
import type { FileEntry } from '../../../shared/types';

const icons = {
  copied: <Check className="size-4 text-emerald-600" />,
  'already there': <SkipForward className="size-4 text-zinc-400" />,
  FAILED: <X className="size-4 text-red-500" />,
};

export function FileTable({ files, search }: { files: FileEntry[]; search: string }) {
  const shown = files.filter((entry) => entry.file.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="min-h-40 flex-1 overflow-auto px-3 pb-2">
      <table className="w-full table-fixed text-left text-sm">
        <thead className="text-xs text-zinc-500">
          <tr className="border-b border-zinc-200">
            <th className="w-10 py-2 text-center font-medium">#</th>
            <th className="py-2 font-medium">Name</th>
            <th className="w-24 py-2 font-medium">Size</th>
            <th className="w-32 py-2 font-medium">Status</th>
            <th className="w-24 py-2 font-medium">Time</th>
          </tr>
        </thead>
        <tbody id="log">
          {shown.map((entry, index) => {
            const parts = entry.file.split(/[\\/]/);
            const name = parts.pop();
            return (
              <tr key={entry.file} className="hover:bg-zinc-100" title={entry.file}>
                <td className="rounded-l-lg text-center text-xs text-zinc-500">{index + 1}</td>
                <td className="py-1.5">
                  <div className="flex items-center gap-3">
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-zinc-100"><File className="size-4 text-fuchsia-500" /></span>
                    <span className="min-w-0">
                      <span className="block truncate">{name}</span>
                      <span className="block truncate text-xs text-zinc-500">{parts.join('\\') || 'Top folder'}</span>
                    </span>
                  </div>
                </td>
                <td className="text-xs text-zinc-500">{size(entry.size)}</td>
                <td>
                  <span className="flex items-center gap-1.5 text-xs">{icons[entry.result]} {entry.result}</span>
                </td>
                <td className="rounded-r-lg text-xs text-zinc-500 tabular-nums">{entry.at ? new Date(entry.at).toLocaleTimeString() : ''}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {shown.length === 0 && <p className="py-6 text-center text-xs text-zinc-500">{search ? 'No file matches your search.' : 'Copied files appear here.'}</p>}
    </div>
  );
}
