import { Check } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { Button } from '../../shared/components/Button';
import { FolderField } from '../../shared/components/FolderField';
import { Switch } from '../../shared/components/Switch';
import type { Settings } from '../../shared/types';
import type { SettingsStore } from './useSettings';

const input = 'h-10 rounded-lg border border-zinc-300 bg-white px-3 text-sm outline-none focus:border-blue-600 focus:ring-3 focus:ring-blue-600/15';

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="card space-y-4 p-5">
      <h2 className="text-sm font-semibold">{title}</h2>
      {children}
    </section>
  );
}

interface Props {
  store: SettingsStore;
  copyFolders: { source: string; destination: string };
}

export function SettingsPage({ store, copyFolders }: Props) {
  const [draft, setDraft] = useState<Settings | null>(store.saved);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  useEffect(() => setDraft(store.saved), [store.saved]);
  if (!draft) return null;

  const set = (changes: Partial<Settings>) => {
    setDraft({ ...draft, ...changes });
    setResult(null);
  };

  async function save() {
    const error = await store.save(draft!);
    setResult(error ? { ok: false, text: error } : { ok: true, text: 'Saved' });
  }

  return (
    <div className="h-full overflow-auto">
      <div className="mx-auto max-w-2xl space-y-4 pb-4">
        <div>
          <h1 className="text-2xl font-bold">Settings</h1>
          <p className="text-sm text-zinc-500">Let the app work by itself. The computer must be on, and the app open.</p>
          <p className="mt-1 text-sm font-medium text-blue-600">Version {store.version}. Updates install automatically.</p>
        </div>

        <Card title="Automatic copy">
          <Switch label="Copy by itself" hint="Changed files with the same name are replaced. Nothing is deleted."
            checked={draft.copyEnabled} onChange={(copyEnabled) => set({ copyEnabled })} />
          <FolderField id="auto-source" label="Copy from" value={draft.source} placeholder="C:\MyFiles" onChange={(source) => set({ source })} />
          <FolderField id="auto-destination" label="Copy to" value={draft.destination} placeholder="D:\Backup" onChange={(destination) => set({ destination })} />
          <div className="flex flex-wrap items-end justify-between gap-3">
            <label className="text-xs font-medium text-zinc-600">
              Every (minutes)
              <input type="number" min={1} value={draft.everyMinutes || ''} onChange={(event) => set({ everyMinutes: Number(event.target.value) })}
                className={`${input} mt-1 block w-32`} />
            </label>
            <Button disabled={!copyFolders.source || !copyFolders.destination} onClick={() => set(copyFolders)}>
              Use folders from the Copy page
            </Button>
          </div>
        </Card>

        <Card title="Automatic CSX data">
          <Switch label="Get CSX data every day" hint="Chrome opens by itself at this time." checked={draft.csxEnabled}
            onChange={(csxEnabled) => set({ csxEnabled })} />
          <label className="block text-xs font-medium text-zinc-600">
            Time
            <input type="time" value={draft.csxTime} onChange={(event) => set({ csxTime: event.target.value })} className={`${input} mt-1 block w-32`} />
          </label>
          <FolderField id="csx-folder" label="Save the text file in" value={draft.csxFolder} placeholder="C:\CSX" onChange={(csxFolder) => set({ csxFolder })} />
        </Card>

        <Card title="Windows">
          <Switch label="Open when Windows starts" disabled={!store.canStartWithWindows}
            hint={store.canStartWithWindows ? undefined : 'Available after the app is built as an .exe.'}
            checked={draft.startWithWindows} onChange={(startWithWindows) => set({ startWithWindows })} />
        </Card>

        <div className="sticky bottom-0 -mb-4 flex items-center justify-end gap-3 border-t border-zinc-200 bg-zinc-100 py-3">
          {result && (
            <p role="alert" className={`flex items-center gap-1 text-sm ${result.ok ? 'text-emerald-700' : 'text-red-700'}`}>
              {result.ok && <Check className="size-4" />} {result.text}
            </p>
          )}
          <Button variant="primary" onClick={save}>Save settings</Button>
        </div>
      </div>
    </div>
  );
}
