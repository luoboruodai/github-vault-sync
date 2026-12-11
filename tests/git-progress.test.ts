import { describe, expect, it } from 'vitest';
import { parseGitTransferProgress } from '../src/git';

describe('Git transfer progress parsing', () => {
  it('reads LFS object progress with transferred bytes and rate', () => {
    expect(parseGitTransferProgress('Uploading LFS objects:  39% (39/100), 12 MB | 2 MB/s\r'))
      .toEqual({ kind: 'lfs', completed: 39, total: 100, percent: 39, bytes: '12 MB', rate: '2 MB/s' });
  });
  it('reads the latest Git pack progress', () => {
    expect(parseGitTransferProgress('Writing objects:  1% (1/200)\rWriting objects:  80% (160/200)\r'))
      .toEqual({ kind: 'git', completed: 160, total: 200, percent: 80 });
  });
  it('tolerates the trailing done marker of a finished LFS transfer', () => {
    expect(parseGitTransferProgress('Uploading LFS objects: 100% (5/5), 1.1 GB | 0 B/s, done.\n'))
      .toEqual({ kind: 'lfs', completed: 5, total: 5, percent: 100, bytes: '1.1 GB', rate: '0 B/s' });
  });
  it('keeps the newest update when the object count is unchanged but the rate moved', () => {
    expect(parseGitTransferProgress(
      'Uploading LFS objects:  39% (39/100), 12 MB | 2 MB/s\rUploading LFS objects:  39% (39/100), 13 MB | 480 KB/s\r'
    )).toEqual({ kind: 'lfs', completed: 39, total: 100, percent: 39, bytes: '13 MB', rate: '480 KB/s' });
  });
  it('does not report a fabricated percentage when there is no Git progress', () => {
    expect(parseGitTransferProgress('Receiving remote data...')).toBeNull();
  });
});
