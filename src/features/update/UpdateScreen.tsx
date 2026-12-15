import { useEffect, useRef } from 'react';
// ?no-inline keeps it a file, which the security rule of the app allows.
import logo from '../../../assets/icon.svg?no-inline';
import app from '../../../app-name.json';
import type { UpdateStatus } from '../../shared/types';
import { useUpdate } from './useUpdate';

// A forced update: the popup covers the app and has no buttons.
export function UpdateScreen() {
  const status = useUpdate();
  if (!status || status.phase === 'none') return null;

  // A running job is never stopped: say what happens next, and let it finish.
  if (status.phase === 'waiting') {
    return (
      <p role="status" className="shrink-0 border-t border-blue-200 bg-blue-50 px-4 py-2 text-center text-sm text-blue-900">
        {app.name} will update to version {status.version} as soon as your job is finished.
      </p>
    );
  }
  return <Popup status={status} />;
}

function Popup({ status: { phase, version, from, percent } }: { status: UpdateStatus }) {
  const dialog = useRef<HTMLDialogElement>(null);
  // A modal dialog also blocks the keyboard from reaching the app behind it.
  useEffect(() => dialog.current?.showModal(), []);

  const downloading = phase === 'downloading';

  return (
    <dialog ref={dialog} aria-label="App update" onCancel={(event) => event.preventDefault()} onClose={() => dialog.current?.showModal()}
      className="m-auto w-[26rem] max-w-[calc(100%-2rem)] rounded-2xl bg-white p-8 text-center text-zinc-800 shadow-2xl outline-none backdrop:bg-zinc-900/50 backdrop:backdrop-blur-sm">
      <img src={logo} alt="" className="mx-auto size-16" />
      <h2 className="mt-4 text-xl font-semibold">Updating {app.name}</h2>
      <p className="mt-1 text-sm text-zinc-500">Version {from} → {version}</p>

      <div role="progressbar" aria-label="Update progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={downloading ? percent : undefined}
        className="mt-6 h-1.5 overflow-hidden rounded-full bg-zinc-100">
        {downloading
          ? <div className="h-full rounded-full bg-blue-600 transition-[width] duration-300" style={{ width: `${percent}%` }} />
          : <div className="h-full w-1/3 animate-slide rounded-full bg-blue-600" />}
      </div>
      <div className="mt-2 flex justify-between text-xs text-zinc-500">
        <span>{downloading ? 'Downloading' : 'Installing'}</span>
        {downloading && <span className="tabular-nums">{percent}%</span>}
      </div>

      <p className="mt-6 border-t border-zinc-100 pt-4 text-xs text-zinc-500">
        {downloading ? 'Please keep your computer on.' : `${app.name} will close and open again by itself.`}
      </p>
    </dialog>
  );
}
