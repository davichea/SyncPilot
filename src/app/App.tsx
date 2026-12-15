import { useState } from 'react';
import { CopyPage } from '../features/copy/CopyPage';
import { useCopier } from '../features/copy/useCopier';
import { useSaved } from '../features/copy/useSaved';
import { CsxPage } from '../features/csx/CsxPage';
import { useCsx } from '../features/csx/useCsx';
import { HistoryPage } from '../features/history/HistoryPage';
import { SettingsPage } from '../features/settings/SettingsPage';
import { useSettings } from '../features/settings/useSettings';
import { UpdateScreen } from '../features/update/UpdateScreen';
import { StatusBar } from '../shared/components/StatusBar';
import { TopBar, type Page } from '../shared/components/TopBar';
import type { Settings } from '../shared/types';

// The short text in the top bar.
function automaticText(settings: Settings | null) {
  const parts = [];
  if (settings?.copyEnabled) parts.push(`copy every ${settings.everyMinutes} min`);
  if (settings?.csxEnabled) parts.push(`CSX at ${settings.csxTime}`);
  return parts.length ? `Automatic: ${parts.join(', ')}` : '';
}

export function App() {
  const [page, setPage] = useState<Page>('copy');
  const [search, setSearch] = useState('');
  const [source, setSource] = useSaved('source');
  const [destination, setDestination] = useSaved('destination');
  const copier = useCopier();
  const csx = useCsx();
  const settings = useSettings();

  const open = (next: Page) => {
    setPage(next);
    setSearch('');
  };

  return (
    <div className="flex h-full flex-col">
      <TopBar page={page} onSelect={open} search={search} onSearch={setSearch} automatic={automaticText(settings.saved)} />
      <main className="min-h-0 flex-1 p-3">
        {page === 'copy' && (
          <CopyPage copier={copier} search={search} source={source} destination={destination}
            setSource={setSource} setDestination={setDestination} />
        )}
        {page === 'history' && <HistoryPage history={copier.history} search={search} />}
        {page === 'csx' && <CsxPage csx={csx} search={search} />}
        {page === 'settings' && <SettingsPage store={settings} copyFolders={{ source, destination }} />}
      </main>
      {copier.busy && page !== 'copy' && <StatusBar job={copier.job} onOpen={() => open('copy')} />}
      <UpdateScreen />
    </div>
  );
}
