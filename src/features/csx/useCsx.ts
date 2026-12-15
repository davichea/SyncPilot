// State of the CSX data, kept when you change pages.
import { useEffect, useState } from 'react';
import type { CsxStep } from '../../shared/types';

const handlers = {
  started: () => {},
  step: (_step: CsxStep) => {},
  done: (_result: { text?: string; error?: string }) => {},
};
let listening = false;

export function useCsx() {
  const [text, setText] = useState('');
  const [step, setStep] = useState<CsxStep | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    handlers.started = () => {
      setBusy(true);
      setStep(null);
      setError('');
    };
    handlers.step = setStep;
    handlers.done = (result) => {
      setBusy(false);
      if (result.error) setError(result.error);
      else setText(result.text ?? '');
    };
    window.copier.csxLatest().then(setText);
    if (listening) return;
    listening = true;
    window.copier.onCsxStarted(() => handlers.started());
    window.copier.onCsxStep((value) => handlers.step(value));
    window.copier.onCsxDone((value) => handlers.done(value));
  }, []);

  return { text, step, busy, error, run: () => window.copier.csxRun(), open: () => window.copier.csxOpen() };
}

export type Csx = ReturnType<typeof useCsx>;
