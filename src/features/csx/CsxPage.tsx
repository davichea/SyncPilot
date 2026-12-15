import { Download, FileText, LoaderCircle } from 'lucide-react';
import type { Csx } from './useCsx';

const button = 'flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium disabled:cursor-default disabled:opacity-50';

export function CsxPage({ csx, search }: { csx: Csx; search: string }) {
  const { text, step, busy, error } = csx;
  const lines = search ? text.split('\n').filter((line) => line.toLowerCase().includes(search.toLowerCase())) : null;

  return (
    <section className="card flex h-full flex-col p-5">
      <div className="flex items-center gap-3">
        <div className="mr-auto">
          <h1 className="text-2xl font-bold">CSX data</h1>
          <p className="text-xs text-zinc-500">Cambodia Securities Exchange, csx.com.kh</p>
        </div>
        <button onClick={csx.open} disabled={!text} className={`${button} border border-zinc-300 bg-white hover:bg-zinc-100`}>
          <FileText className="size-4" /> Open text file
        </button>
        <button onClick={csx.run} disabled={busy} className={`${button} bg-blue-600 text-white hover:bg-blue-700`}>
          {busy ? <LoaderCircle className="size-4 animate-spin" /> : <Download className="size-4" />} Get new data
        </button>
      </div>

      {busy && (
        <div className="mt-4">
          <p role="status" className="text-xs text-zinc-600">
            {step ? `Reading ${step.index + 1} of ${step.total}: ${step.name}` : 'Opening Chrome…'}
          </p>
          <div className="mt-1 h-2 overflow-hidden rounded-full bg-zinc-100">
            <div className="h-full rounded-full bg-blue-600 transition-[width]" style={{ width: `${step ? (step.index / step.total) * 100 : 0}%` }} />
          </div>
        </div>
      )}
      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-xs text-red-700">{error}</p>}

      <pre className="mt-4 min-h-0 flex-1 overflow-auto rounded-xl border border-zinc-200 bg-zinc-50 p-4 font-mono text-xs whitespace-pre-wrap select-text">
        {lines ? lines.join('\n') || 'Nothing matches your search.' : text || 'No data yet. Click "Get new data". A Chrome window will open.'}
      </pre>
    </section>
  );
}
