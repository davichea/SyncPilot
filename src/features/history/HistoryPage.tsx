import { History } from 'lucide-react';
import { size } from '../../shared/lib/format';
import type { HistoryItem } from '../../shared/types';

export function HistoryPage({ history, search }: { history: HistoryItem[]; search: string }) {
  const shown = history.filter((item) => `${item.source} ${item.destination} ${item.status}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <section className="card h-full overflow-auto p-5">
      <h1 className="mb-3 text-2xl font-bold">History</h1>
      {shown.length === 0 ? (
        <div className="py-16 text-center text-sm text-zinc-500">
          <History className="mx-auto mb-2 size-8 text-zinc-300" />
          {search ? 'Nothing matches your search.' : 'No copies yet.'}
        </div>
      ) : (
        <table className="w-full table-fixed text-left text-sm">
          <thead className="text-xs text-zinc-500">
            <tr className="border-b border-zinc-200">
              <th className="px-2 py-2 font-medium">Folders</th>
              <th className="w-36 font-medium">Status</th>
              <th className="w-32 font-medium">Files</th>
              <th className="w-28 font-medium">Started by</th>
              <th className="w-44 font-medium">Date</th>
            </tr>
          </thead>
          <tbody id="history">
            {shown.map((item) => (
              <tr key={item.id} className="border-b border-zinc-100 hover:bg-zinc-50">
                <td className="px-2 py-3 text-xs break-all select-text">{item.source} → {item.destination}</td>
                <td className={item.status === 'finished' ? 'text-emerald-700' : 'text-amber-700'}>{item.status}</td>
                <td className="text-xs text-zinc-500">{item.doneFiles} of {item.totalFiles} · {size(item.totalBytes)}</td>
                <td className="text-xs text-zinc-500">{item.automatic ? 'Schedule' : 'You'}</td>
                <td className="text-xs text-zinc-500">{new Date(item.finishedAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
