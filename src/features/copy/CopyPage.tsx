import { CopyCard } from './components/CopyCard';
import { DetailsPanel } from './components/DetailsPanel';
import { FileTable } from './components/FileTable';
import { ProcessPanel } from './components/ProcessPanel';
import { RecentList } from './components/RecentList';
import type { Copier } from './useCopier';

interface Props {
  copier: Copier;
  search: string;
  source: string;
  destination: string;
  setSource(value: string): void;
  setDestination(value: string): void;
}

export function CopyPage({ copier, search, ...folders }: Props) {
  const { job, busy, files, history } = copier;
  const started = busy || job !== null;

  return (
    <div className="flex h-full gap-3">
      <RecentList history={history} source={folders.source} destination={folders.destination} disabled={busy}
        onPick={(from, to) => { folders.setSource(from); folders.setDestination(to); }} />
      <section className="card flex min-w-0 flex-1 flex-col overflow-auto">
        <CopyCard copier={copier} {...folders} />
        {started && <ProcessPanel job={job} busy={busy} />}
        <FileTable files={files} search={search} />
      </section>
      {started && <DetailsPanel job={job} />}
    </div>
  );
}
