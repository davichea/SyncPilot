import { LoaderCircle } from 'lucide-react';
import { Button } from '../../shared/components/Button';
import { useUpdate } from './useUpdate';

const text = {
  downloading: 'Getting the new version…',
  ready: 'Getting ready to install…',
  installing: 'Installing. The app will close and open again by itself.',
};

// Found while opening: a loading screen, nothing to click.
// Found later: a small bar, so your work is not interrupted.
export function UpdateScreen() {
  const status = useUpdate();
  if (!status || status.phase === 'none') return null;
  const { phase, version, percent, auto } = status;

  if (phase === 'installing' || (auto && phase !== 'waiting')) {
    return (
      <div role="dialog" aria-modal="true" aria-label="App update" className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-white p-6 text-center">
        <LoaderCircle className="size-12 animate-spin text-blue-600" />
        <div>
          <h2 className="text-lg font-bold">Updating to version {version}</h2>
          <p className="mt-1 text-sm text-zinc-500">{text[phase]}</p>
        </div>
        {phase === 'downloading' && (
          <div className="w-72">
            <div role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} className="h-2 overflow-hidden rounded-full bg-zinc-100">
              <div className="h-full rounded-full bg-blue-600 transition-all" style={{ width: `${percent}%` }} />
            </div>
            <p className="mt-1 text-xs text-zinc-500">{percent}%</p>
          </div>
        )}
        {/* For slow internet: keep working, and restart when you like. */}
        {phase !== 'installing' && (
          <button type="button" onClick={() => window.copier.postponeUpdate()} className="cursor-pointer text-sm text-zinc-500 underline">Not now</button>
        )}
      </div>
    );
  }

  if (phase === 'downloading') return null; // quietly in the background
  return (
    <div role="status" className="flex items-center justify-between gap-3 border-t border-blue-200 bg-blue-50 px-4 py-2 text-sm">
      <span>{phase === 'waiting' ? `Version ${version} installs when your job is finished.` : `Version ${version} is ready.`}</span>
      {phase === 'ready' && <Button variant="primary" onClick={() => window.copier.installUpdate()}>Restart now</Button>}
    </div>
  );
}
