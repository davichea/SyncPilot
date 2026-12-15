import { Check, LoaderCircle } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../shared/components/Button';
import { useUpdate } from './useUpdate';

const steps = ['Download', 'Install', 'Open again'];

const text = {
  downloading: ['Downloading the new version', 'You can keep working while it downloads.'],
  ready: ['The new version is ready', 'The app will close, update, and open again by itself. Your settings are kept.'],
  waiting: ['Waiting for your job to finish', 'The update starts when the copy or CSX data is done.'],
  installing: ['Installing…', 'The app will close and open again in about a minute. Please do not open it yourself.'],
};

// Covers the app to show what the update is doing.
export function UpdateScreen() {
  const status = useUpdate();
  const [hidden, setHidden] = useState('');
  if (!status || status.phase === 'none') return null;

  const { phase, version, percent } = status;
  const key = `${version} ${phase}`; // after "Later", the next step shows again
  if (hidden === key && phase !== 'installing') return null;

  const current = phase === 'installing' ? 1 : 0;
  const done = phase === 'ready' || phase === 'waiting';
  const [title, hint] = text[phase];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/40 p-4">
      <div role="dialog" aria-modal="true" aria-label="App update" className="card w-full max-w-md space-y-5 p-6 shadow-xl">
        <div>
          <p className="text-xs font-medium text-blue-600">Version {version}</p>
          <h2 className="text-lg font-bold">{title}</h2>
          <p className="mt-1 text-sm text-zinc-500">{hint}</p>
        </div>

        <ol className="flex justify-between gap-2">
          {steps.map((step, index) => {
            const finished = index < current || (index === 0 && done);
            const active = index === current && !finished;
            return (
              <li key={step} className={`flex items-center gap-2 text-sm ${finished ? 'text-emerald-700' : active ? 'font-semibold text-blue-700' : 'text-zinc-400'}`}>
                <span className={`flex size-6 items-center justify-center rounded-full text-xs ${finished ? 'bg-emerald-100' : active ? 'bg-blue-100' : 'bg-zinc-100'}`}>
                  {finished ? <Check className="size-4" /> : active ? <LoaderCircle className="size-4 animate-spin" /> : index + 1}
                </span>
                {step}
              </li>
            );
          })}
        </ol>

        {phase === 'downloading' && (
          <div>
            <div role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} className="h-2 overflow-hidden rounded-full bg-zinc-100">
              <div className="h-full rounded-full bg-blue-600 transition-all" style={{ width: `${percent}%` }} />
            </div>
            <p className="mt-1 text-right text-xs text-zinc-500">{percent}%</p>
          </div>
        )}

        {phase !== 'installing' && (
          <div className="flex justify-end gap-2">
            <Button onClick={() => setHidden(key)}>{phase === 'ready' ? 'Later' : 'Hide'}</Button>
            {phase === 'ready' && <Button variant="primary" onClick={() => window.copier.installUpdate()}>Restart now</Button>}
          </div>
        )}
      </div>
    </div>
  );
}
