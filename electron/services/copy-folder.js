// Copies a folder to another folder. It never deletes anything.
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');
const { Transform } = require('node:stream');
const { pipeline } = require('node:stream/promises');

async function listFiles(root, dir = '', files = [], errors = []) {
  let entries;
  try {
    entries = await fsp.readdir(path.join(root, dir), { withFileTypes: true });
  } catch (error) {
    if (!dir) throw error;
    errors.push(`${dir}: ${error.message}`);
    return { files, errors };
  }
  for (const entry of entries) {
    const relative = path.join(dir, entry.name);
    if (entry.isDirectory()) await listFiles(root, relative, files, errors);
    else if (entry.isFile()) files.push(relative);
  }
  return { files, errors };
}

function isInside(parent, child) {
  const relative = path.relative(parent, child);
  return relative === '' || (!relative.startsWith('..') && !path.isAbsolute(relative));
}

// A file with the same size and time was copied before, so it can be skipped.
async function alreadyCopied(target, source) {
  try {
    const existing = await fsp.stat(target);
    return existing.size === source.size && Math.abs(existing.mtimeMs - source.mtimeMs) < 2000;
  } catch {
    return false;
  }
}

async function copyFolder({ source, destination, signal, onProgress = () => {}, onFile = () => {} }) {
  const from = path.resolve(source);
  const to = path.resolve(destination);
  if (isInside(from, to) || isInside(to, from)) {
    throw new Error('The two folders must be different, and one cannot be inside the other.');
  }

  const { files, errors } = await listFiles(from);
  const stats = new Map();
  const progress = {
    status: 'running', currentFile: '', currentBytes: 0, currentSize: 0, errors,
    totalFiles: files.length, doneFiles: 0, skippedFiles: 0, skippedBytes: 0, totalBytes: 0, doneBytes: 0,
  };
  for (const file of files) {
    const stat = await fsp.stat(path.join(from, file)).catch(() => null);
    stats.set(file, stat);
    progress.totalBytes += stat?.size ?? 0;
  }
  onProgress(progress);

  for (const file of files) {
    if (signal?.aborted) break;
    const input = path.join(from, file);
    const output = path.join(to, file);
    const partial = `${output}.copying`;
    const before = progress.doneBytes;
    progress.currentFile = file;
    progress.currentBytes = 0;
    progress.currentSize = stats.get(file)?.size ?? 0;
    try {
      const stat = stats.get(file) ?? (await fsp.stat(input));
      if (await alreadyCopied(output, stat)) {
        progress.skippedFiles += 1;
        progress.skippedBytes += stat.size;
        progress.doneBytes += stat.size;
        onFile({ file, size: stat.size, result: 'already there' });
      } else {
        await fsp.mkdir(path.dirname(output), { recursive: true });
        const counter = new Transform({
          transform(chunk, _encoding, done) {
            progress.doneBytes += chunk.length;
            progress.currentBytes += chunk.length;
            onProgress(progress);
            done(null, chunk);
          },
        });
        await pipeline(fs.createReadStream(input), counter, fs.createWriteStream(partial), { signal });
        await fsp.utimes(partial, stat.atime, stat.mtime);
        await fsp.rename(partial, output);
        onFile({ file, size: stat.size, result: 'copied' });
      }
      progress.doneFiles += 1;
    } catch (error) {
      await fsp.rm(partial, { force: true }).catch(() => {});
      progress.doneBytes = before;
      if (signal?.aborted) break;
      errors.push(`${file}: ${error.message}`);
      onFile({ file, size: stats.get(file)?.size ?? 0, result: 'FAILED' });
    }
    onProgress(progress);
  }

  progress.currentFile = '';
  progress.status = signal?.aborted ? 'cancelled' : errors.length ? 'finished with errors' : 'finished';
  onProgress(progress);
  return progress;
}

module.exports = { copyFolder };
