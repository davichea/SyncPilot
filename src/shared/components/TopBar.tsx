import { Clock, Copy, Globe, History, Search, Settings } from 'lucide-react';
// ?no-inline keeps it a file, which the security rule of the app allows.
import logo from '../../../assets/icon.svg?no-inline';
import app from '../../../app-name.json';

export type Page = 'copy' | 'history' | 'csx' | 'settings';

const tabs = [
  { id: 'copy', label: 'Copy', Icon: Copy },
  { id: 'history', label: 'History', Icon: History },
  { id: 'csx', label: 'CSX data', Icon: Globe },
  { id: 'settings', label: 'Settings', Icon: Settings },
] as const;

const searchText: Partial<Record<Page, string>> = { copy: 'Search files', history: 'Search history', csx: 'Search CSX data' };

interface Props {
  page: Page;
  search: string;
  automatic: string;
  onSelect(page: Page): void;
  onSearch(value: string): void;
}

export function TopBar({ page, search, automatic, onSelect, onSearch }: Props) {
  return (
    // The right padding leaves room for the Windows buttons.
    <header className="drag flex h-12 shrink-0 items-center gap-1 border-b border-zinc-200 bg-white pr-40 pl-4">
      <img src={logo} alt="" className="mr-2 size-7" />
      <span className="mr-3 hidden text-sm font-semibold lg:block">{app.name}</span>
      {tabs.map(({ id, label, Icon }) => (
        <button key={id} onClick={() => onSelect(id)} aria-current={page === id ? 'page' : undefined}
          className={`no-drag flex shrink-0 cursor-pointer items-center gap-2 rounded-lg px-3 py-1.5 text-sm transition ${page === id ? 'bg-blue-50 font-medium text-blue-700' : 'text-zinc-600 hover:bg-zinc-100'}`}>
          <Icon className="size-4" /> {label}
        </button>
      ))}
      <button onClick={() => onSelect('settings')} title={automatic || 'Automatic is off'}
        className={`no-drag ml-auto hidden min-w-0 cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs xl:flex ${automatic ? 'bg-emerald-50 text-emerald-700' : 'bg-zinc-100 text-zinc-500'}`}>
        <Clock className="size-3.5 shrink-0" /> <span className="truncate">{automatic || 'Automatic is off'}</span>
      </button>
      {searchText[page] && (
        <label className="no-drag ml-2 flex h-8 w-48 min-w-0 items-center gap-2 rounded-lg border border-zinc-300 bg-white px-3 focus-within:border-blue-600 focus-within:ring-3 focus-within:ring-blue-600/15 max-xl:ml-auto">
          <Search className="size-4 shrink-0 text-zinc-400" />
          <input value={search} onChange={(event) => onSearch(event.target.value)} placeholder={searchText[page]}
            className="w-full min-w-0 bg-transparent text-sm outline-none select-text" />
        </label>
      )}
    </header>
  );
}
