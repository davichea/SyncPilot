export interface Job {
  id: string;
  source: string;
  destination: string;
  automatic: boolean;
  startedAt: number;
  status: string;
  currentFile: string;
  currentBytes: number;
  currentSize: number;
  errors: string[];
  totalFiles: number;
  doneFiles: number;
  skippedFiles: number;
  totalBytes: number;
  doneBytes: number;
  skippedBytes: number;
}

export interface FileEntry {
  file: string;
  size: number;
  at?: number;
  result: 'copied' | 'already there' | 'FAILED';
}

export interface HistoryItem extends Job {
  finishedAt: number;
}

export interface CsxStep {
  index: number;
  total: number;
  name: string;
}

export interface Settings {
  copyEnabled: boolean;
  source: string;
  destination: string;
  everyMinutes: number;
  csxEnabled: boolean;
  csxTime: string;
  csxFolder: string;
  startWithWindows: boolean;
}

export interface SettingsView {
  settings: Settings;
  canStartWithWindows: boolean;
  version: string;
  error?: string;
}

export interface UpdateStatus {
  phase: 'none' | 'downloading' | 'ready' | 'waiting' | 'installing';
  version: string;
  percent: number;
  auto: boolean;
}

type Listen<T = void> = (callback: (data: T) => void) => void;
type CsxResult = { text?: string; error?: string };

declare global {
  interface Window {
    copier: {
      pickFolder(): Promise<string | null>;
      start(folders: { source: string; destination: string }): Promise<Job & { error?: string }>;
      cancel(): Promise<void>;
      onStarted: Listen;
      onProgress: Listen<Job>;
      onFile: Listen<FileEntry>;
      onDone: Listen<Job & { error?: string }>;

      csxLatest(): Promise<string>;
      csxRun(): Promise<CsxResult>;
      csxOpen(): Promise<string>;
      onCsxStarted: Listen;
      onCsxStep: Listen<CsxStep>;
      onCsxDone: Listen<CsxResult>;

      getUpdate(): Promise<UpdateStatus>;
      installUpdate(): Promise<void>;
      postponeUpdate(): Promise<void>;
      onUpdate: Listen<UpdateStatus>;

      getSettings(): Promise<SettingsView>;
      saveSettings(changes: Partial<Settings>): Promise<SettingsView>;
    };
  }
}
