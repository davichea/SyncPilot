import { FolderOpen } from 'lucide-react';

interface Props {
  id: string;
  label: string;
  value: string;
  placeholder: string;
  disabled?: boolean;
  onChange(value: string): void;
}

export function FolderField({ id, label, value, placeholder, disabled, onChange }: Props) {
  async function browse() {
    const folder = await window.copier.pickFolder();
    if (folder) onChange(folder);
  }

  return (
    <div className="min-w-0 flex-1">
      <label htmlFor={id} className="mb-1 block text-xs font-medium text-zinc-600">{label}</label>
      <div className={`flex h-10 items-center overflow-hidden rounded-lg border border-zinc-300 shadow-xs transition ${disabled
        ? 'bg-zinc-50'
        : 'bg-white hover:border-zinc-400 focus-within:border-blue-600 focus-within:ring-3 focus-within:ring-blue-600/15'}`}>
        <input id={id} value={value} disabled={disabled} placeholder={placeholder} title={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-full w-full min-w-0 bg-transparent px-3 text-sm text-zinc-900 outline-none select-text placeholder:text-zinc-400 disabled:text-zinc-500" />
        <button type="button" aria-label={`Browse ${label}`} onClick={browse} disabled={disabled}
          className="flex h-full shrink-0 cursor-pointer items-center gap-1.5 border-l border-zinc-300 bg-zinc-50 px-3 text-xs font-medium text-zinc-700 hover:bg-zinc-100 disabled:cursor-default disabled:opacity-50">
          <FolderOpen className="size-4" /> Browse
        </button>
      </div>
    </div>
  );
}
