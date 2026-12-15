interface Props {
  label: string;
  hint?: string;
  checked: boolean;
  disabled?: boolean;
  onChange(value: boolean): void;
}

export function Switch({ label, hint, checked, disabled, onChange }: Props) {
  return (
    <div className="flex items-center gap-4">
      <div className="mr-auto">
        <p className="text-sm font-medium">{label}</p>
        {hint && <p className="text-xs text-zinc-500">{hint}</p>}
      </div>
      <button type="button" role="switch" aria-label={label} aria-checked={checked} disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`h-6 w-11 shrink-0 cursor-pointer rounded-full p-0.5 transition focus-visible:ring-3 focus-visible:ring-blue-600/30 disabled:cursor-default disabled:opacity-40 ${checked ? 'bg-blue-600' : 'bg-zinc-300'}`}>
        <span className={`block size-5 rounded-full bg-white shadow transition ${checked ? 'translate-x-5' : ''}`} />
      </button>
    </div>
  );
}
