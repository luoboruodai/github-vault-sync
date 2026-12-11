import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  CURRENT_SETTINGS_SCHEMA,
  isOwnPluginSettings,
  loadInitialPluginSettings,
  normalizeHttpProxy,
  normalizeSettings
} from '../src/settings';
import { DEFAULT_EXCLUDE_PATTERNS, DEFAULT_SETTINGS, LEGACY_PLUGIN_ID, PLUGIN_ID } from '../src/types';
import { pluginDataPath } from '../src/utils';

const roots: string[] = [];
afterEach(async () => {
  await Promise.all(roots.splice(0).map((root) => fs.rm(root, { recursive: true, force: true })));
});

describe('settings migration and network options', () => {
  it('adds mandatory security exclusions without discarding custom legacy rules', () => {
    const result = normalizeSettings({ schemaVersion: 1, excludePatterns: ['**/.DS_Store', '.obsidian/plugins/obsidian-memos/**'] });
    expect(result.changed).toBe(true);
    expect(result.settings.schemaVersion).toBe(CURRENT_SETTINGS_SCHEMA);
    expect(result.settings.excludePatterns).toEqual(expect.arrayContaining(DEFAULT_EXCLUDE_PATTERNS));
    expect(result.settings.excludePatterns).toEqual(expect.arrayContaining(['**/.DS_Store', '.obsidian/plugins/obsidian-memos/**']));
    expect(new Set(result.settings.excludePatterns).size).toBe(result.settings.excludePatterns.length);
  });

  it('keeps a current settings object stable when normalized twice', () => {
    const once = normalizeSettings(DEFAULT_SETTINGS).settings;
    const twice = normalizeSettings(once).settings;
    expect(twice).toEqual(once);
    expect(normalizeSettings(once).changed).toBe(false);
  });

  it('accepts local proxy URLs but rejects credentials and unsupported schemes', () => {
    expect(normalizeHttpProxy(' http://127.0.0.1:7897/ ')).toBe('http://127.0.0.1:7897');
    expect(normalizeHttpProxy('socks5h://127.0.0.1:1080')).toBe('socks5h://127.0.0.1:1080');
    expect(normalizeHttpProxy('')).toBe('');
    expect(() => normalizeHttpProxy('http://user:pass@127.0.0.1:7897')).toThrow(/不要包含/);
    expect(() => normalizeHttpProxy('ftp://127.0.0.1:21')).toThrow(/只支持/);
  });

  it('migrates media settings and adds AVIF to legacy LFS rules only once', () => {
    const migrated = normalizeSettings({
      schemaVersion: 2,
      lfsPatterns: ['*.png'],
      mediaSizeThresholdMB: 4,
      mediaExcludePatterns: [' 图片存储/** '],
      mediaQualityFloorPsnr: 40,
      mediaShowSavings: false
    });
    expect(migrated.changed).toBe(true);
    expect(migrated.settings.lfsPatterns).toEqual(['*.png', '*.avif']);
    expect(migrated.settings.mediaSizeThresholdMB).toBe(4);
    expect(migrated.settings.mediaExcludePatterns).toEqual(['图片存储/**']);
    expect(migrated.settings.mediaQualityFloorPsnr).toBe(40);
    expect(migrated.settings.mediaShowSavings).toBe(false);
    expect(normalizeSettings(migrated.settings).changed).toBe(false);

    const currentWithoutAvif = { ...migrated.settings, lfsPatterns: ['*.png'] };
    expect(normalizeSettings(currentWithoutAvif).settings.lfsPatterns).toEqual(['*.png']);
    expect(normalizeSettings(currentWithoutAvif).changed).toBe(false);
  });

  it('normalizes invalid media values to safe defaults', () => {
    const result = normalizeSettings({
      schemaVersion: CURRENT_SETTINGS_SCHEMA,
      mediaSizeThresholdMB: Number.NaN,
      mediaQualityFloorPsnr: 99,
      mediaExcludePatterns: '图片存储/**' as unknown as string[],
      mediaShowSavings: undefined
    });
    expect(result.settings.mediaSizeThresholdMB).toBe(DEFAULT_SETTINGS.mediaSizeThresholdMB);
    expect(result.settings.mediaQualityFloorPsnr).toBe(DEFAULT_SETTINGS.mediaQualityFloorPsnr);
    expect(result.settings.mediaExcludePatterns).toEqual([]);
    expect(result.settings.mediaShowSavings).toBe(DEFAULT_SETTINGS.mediaShowSavings);
    expect(DEFAULT_SETTINGS.lfsPatterns).toContain('*.avif');
  });

  it('migrates this plugin\'s legacy data.json when the new plugin ID has no settings yet', async () => {
    const vault = await fs.mkdtemp(path.join(os.tmpdir(), 'gvs-legacy-migrate-'));
    roots.push(vault);
    const legacy = {
      ...DEFAULT_SETTINGS,
      schemaVersion: 2,
      token: 'LEGACY_OWN_TEST_TOKEN',
      lfsPatterns: ['*.png', '*.psd'],
      excludePatterns: ['**/.DS_Store'],
      repo: { owner: 'example', name: 'notes', branch: 'main', remoteUrl: 'https://github.com/example/notes.git', private: true }
    };
    const legacyFile = pluginDataPath(vault, LEGACY_PLUGIN_ID);
    await fs.mkdir(path.dirname(legacyFile), { recursive: true });
    const raw = `${JSON.stringify(legacy, null, 2)}\n`;
    await fs.writeFile(legacyFile, raw, 'utf8');

    const initial = await loadInitialPluginSettings(vault, async () => null);
    expect(initial.migratedFromLegacy).toBe(true);
    expect(initial.loaded?.token).toBe('LEGACY_OWN_TEST_TOKEN');
    const normalized = normalizeSettings(initial.loaded);
    expect(normalized.settings.repo?.name).toBe('notes');
    expect(normalized.settings.lfsPatterns).toEqual(['*.png', '*.psd', '*.avif']);
    expect(normalized.settings.excludePatterns).toEqual(expect.arrayContaining(DEFAULT_EXCLUDE_PATTERNS));

    // The legacy directory and file must remain byte-for-byte untouched.
    expect(await fs.readFile(legacyFile, 'utf8')).toBe(raw);
    expect(await fs.readdir(path.dirname(legacyFile))).toEqual(['data.json']);
  });

  it('refuses to import Gitless Vault Sync or malformed data.json from the legacy folder', async () => {
    const vault = await fs.mkdtemp(path.join(os.tmpdir(), 'gvs-legacy-reject-'));
    roots.push(vault);
    const legacyFile = pluginDataPath(vault, LEGACY_PLUGIN_ID);
    await fs.mkdir(path.dirname(legacyFile), { recursive: true });
    const gitlessSettings = {
      githubToken: 'GITLESS_FAKE_TEST_TOKEN',
      repoOwner: 'triptu',
      repoName: 'my-vault',
      branch: 'main',
      syncInterval: 5,
      autoSync: true
    };
    await fs.writeFile(legacyFile, JSON.stringify(gitlessSettings), 'utf8');
    const rejected = await loadInitialPluginSettings(vault, async () => null);
    expect(rejected).toEqual({ loaded: null, migratedFromLegacy: false });

    // Even a schemaVersion alone is insufficient without this plugin's field combination.
    await fs.writeFile(legacyFile, JSON.stringify({ schemaVersion: 1, repo: 'owner/name', token: 'x' }), 'utf8');
    expect((await loadInitialPluginSettings(vault, async () => null)).migratedFromLegacy).toBe(false);

    await fs.writeFile(legacyFile, '{not json', 'utf8');
    expect((await loadInitialPluginSettings(vault, async () => null)).migratedFromLegacy).toBe(false);
    expect(isOwnPluginSettings(gitlessSettings)).toBe(false);
    expect(isOwnPluginSettings(null)).toBe(false);
    expect(isOwnPluginSettings([])).toBe(false);
  });

  it('never overwrites existing settings under the current plugin ID with legacy data', async () => {
    const vault = await fs.mkdtemp(path.join(os.tmpdir(), 'gvs-current-kept-'));
    roots.push(vault);
    const legacyFile = pluginDataPath(vault, LEGACY_PLUGIN_ID);
    await fs.mkdir(path.dirname(legacyFile), { recursive: true });
    await fs.writeFile(legacyFile, JSON.stringify({ ...DEFAULT_SETTINGS, token: 'OLD' }), 'utf8');
    const currentFile = pluginDataPath(vault, PLUGIN_ID);
    await fs.mkdir(path.dirname(currentFile), { recursive: true });
    await fs.writeFile(currentFile, JSON.stringify({ ...DEFAULT_SETTINGS, token: 'CURRENT' }), 'utf8');

    const initial = await loadInitialPluginSettings(vault, async () => JSON.parse(await fs.readFile(currentFile, 'utf8')));
    expect(initial.migratedFromLegacy).toBe(false);
    expect(initial.loaded?.token).toBe('CURRENT');
  });
});
