// State of the copy. It follows the messages from the desktop side,
// so a copy started by the schedule is shown like one you start yourself.
import { useEffect, useState } from 'react';
import type { FileEntry, HistoryItem, Job } from '../../shared/types';

const handlers = {
  started: () => {},
  progress: (_job: Job) => {},
  file: (_entry: FileEntry) => {},
  done: (_job: Job & { error?: string }) => {},
};
let listening = false;

export function useCopier() {
  const [job, setJob] = useState<Job | null>(null);
  const [files, setFiles] = useState<FileEntry[]>([]);
  const [history, setHistory] = useState<HistoryItem[]>(() => JSON.parse(localStorage.getItem('jobs') ?? '[]'));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    handlers.started = () => {
      setBusy(true);
      setJob(null);
      setFiles([]);
      setMessage('');
    };
    handlers.progress = setJob;
    handlers.file = (entry) => setFiles((list) => [{ ...entry, at: Date.now() }, ...list].slice(0, 500));
    handlers.done = (result) => {
      setBusy(false);
      if (result.error) {
        setMessage(result.error);
        return;
      }
      setJob(result);
      setHistory((list) => {
        const next = [{ ...result, finishedAt: Date.now() }, ...list.filter((item) => item.id !== result.id)].slice(0, 50);
        localStorage.setItem('jobs', JSON.stringify(next));
        return next;
      });
    };
    if (listening) return;
    listening = true;
    window.copier.onStarted(() => handlers.started());
    window.copier.onProgress((value) => handlers.progress(value));
    window.copier.onFile((value) => handlers.file(value));
    window.copier.onDone((value) => handlers.done(value));
  }, []);

  return {
    job, files, history, busy, message, setMessage,
    start: (source: string, destination: string) => window.copier.start({ source, destination }),
    cancel: () => window.copier.cancel(),
  };
}

export type Copier = ReturnType<typeof useCopier>;
