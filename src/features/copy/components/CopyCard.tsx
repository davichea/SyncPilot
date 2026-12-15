// Choose the folders and start the copy.
import { Play, Square } from 'lucide-react';
import { Button } from '../../../shared/components/Button';
import { FolderField } from '../../../shared/components/FolderField';
import { size } from '../../../shared/lib/format';
import type { Copier } from '../useCopier';

interface Props {
  copier: Copier;
  source: string;
  destination: string;
  setSource(value: string): void;
  setDestination(value: string): void;
}

export function CopyCard({ copier, source, destination, setSource, setDestination }: Props) {
  const { job, busy, message } = copier;
  const ready = source.trim() !== '' && destination.trim() !== '';
  const status = job
    ? `${job.status} · ${job.doneFiles} of ${job.totalFiles} files · ${size(job.totalBytes)}${job.skippedFiles ? ` · ${job.skippedFiles} already there` : ''}`
    : busy ? 'Reading the folder…' : ready ? 'Ready to copy' : 'Choose two folders to start';

  async function start() {
    const result = await copier.start(source.trim(), destination.trim());
    if (result.error) copier.setMessage(result.error);
  }

  return (
    <div className="shrink-0 space-y-3 p-4">
      <div className="flex flex-col gap-3 xl:flex-row">
        <FolderField id="source" label="From" value={source} onChange={setSource} disabled={busy} placeholder="C:\MyFiles" />
        <FolderField id="destination" label="To" value={destination} onChange={setDestination} disabled={busy} placeholder="D:\Backup" />
      </div>
      <div className="flex items-center gap-3">
        <div className="mr-auto min-w-0">
          <p role="status" className="truncate text-sm font-medium">{status}</p>
          <p className={`text-xs ${message ? 'text-red-700' : 'text-zinc-500'}`}>
            {message || 'Changed files with the same name are replaced. Nothing is deleted.'}
          </p>
        </div>
        {busy
          ? <Button variant="danger" onClick={copier.cancel}><Square className="size-4" /> Cancel</Button>
          : <Button variant="primary" onClick={start} disabled={!ready}><Play className="size-4" /> Start copy</Button>}
      </div>
    </div>
  );
}
