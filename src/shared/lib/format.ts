import type { Job } from '../types';

export function size(bytes: number) {
  if (bytes >= 1024 ** 3) return `${(bytes / 1024 ** 3).toFixed(2)} GB`;
  if (bytes >= 1024 ** 2) return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
  return `${Math.ceil(bytes / 1024)} KB`;
}

export function clock(seconds: number) {
  const whole = Math.round(seconds);
  return `${String(Math.floor(whole / 60)).padStart(2, '0')}:${String(whole % 60).padStart(2, '0')}`;
}

export const folderName = (path: string) => path.split(/[\\/]/).filter(Boolean).pop() ?? path;

export function progressOf(job: Job | null) {
  if (!job) return { percent: 0, seconds: 0, speed: 0, left: 0, active: false };
  const active = job.status === 'running';
  const seconds = (Date.now() - job.startedAt) / 1000;
  const speed = seconds > 0 ? (job.doneBytes - job.skippedBytes) / seconds : 0;
  const percent = job.totalBytes ? Math.floor((job.doneBytes / job.totalBytes) * 100) : active ? 0 : 100;
  const left = active && speed > 0 ? (job.totalBytes - job.doneBytes) / speed : 0;
  return { percent, seconds, speed, left, active };
}
