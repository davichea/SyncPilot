import { useEffect, useState } from 'react';
import type { Settings } from '../../shared/types';

export function useSettings() {
  const [saved, setSaved] = useState<Settings | null>(null);
  const [canStartWithWindows, setCanStart] = useState(false);
  const [version, setVersion] = useState('');

  useEffect(() => {
    window.copier.getSettings().then((view) => {
      setSaved(view.settings);
      setCanStart(view.canStartWithWindows);
      setVersion(view.version);
    });
  }, []);

  async function save(changes: Settings) {
    const view = await window.copier.saveSettings(changes);
    if (!view.error) setSaved(view.settings);
    return view.error ?? '';
  }

  return { saved, canStartWithWindows, version, save };
}

export type SettingsStore = ReturnType<typeof useSettings>;
