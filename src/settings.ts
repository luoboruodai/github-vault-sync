import { promises as fs } from 'node:fs';
import {
  DEFAULT_EXCLUDE_PATTERNS,
  DEFAULT_LFS_PATTERNS,
  DEFAULT_SETTINGS,
  GithubVaultSyncSettings,
  LEGACY_PLUGIN_ID
} from './types';
import { pluginDataPath } from './utils';

export const CURRENT_SETTINGS_SCHEMA = 3;

function normalizePositiveNumber(value: unknown, fallback: number, max: number): number {
  const parsed = typeof value === 'string' ? Number.parseFloat(value) : value;
  return typeof parsed === 'number' && Number.isFinite(parsed) && parsed > 0 && parsed <= max ? parsed : fallback;
}

/**
 * Merge settings from older/prototype builds without dropping user rules.
 * Security exclusions are mandatory: an old `.github-vault-sync.json` or
 * data.json must not silently downgrade the current plaintext safety policy.
 */
export function normalizeSettings(loaded: Partial<GithubVaultSyncSettings> | null | undefined): {
  settings: GithubVaultSyncSettings;
  changed: boolean;
} {
  const source = loaded ?? {};
  const exclude = [...new Set([
    ...DEFAULT_EXCLUDE_PATTERNS,
    ...(Array.isArray(source.excludePatterns) ? source.excludePatterns : [])
  ].map((value) => String(value).trim()).filter(Boolean))];
  const lfs = Array.isArray(source.lfsPatterns) && source.lfsPatterns.length
    ? source.lfsPatterns.map((value) => String(value).trim()).filter(Boolean)
    : [...DEFAULT_LFS_PATTERNS];
  if ((source.schemaVersion ?? 0) < CURRENT_SETTINGS_SCHEMA) lfs.push('*.avif');
  let gitHttpProxy = '';
  if (typeof source.gitHttpProxy === 'string' && source.gitHttpProxy.trim()) {
    try { gitHttpProxy = normalizeHttpProxy(source.gitHttpProxy); } catch { gitHttpProxy = ''; }
  }
  const settings = {
    ...DEFAULT_SETTINGS,
    ...source,
    schemaVersion: CURRENT_SETTINGS_SCHEMA,
    excludePatterns: exclude,
    lfsPatterns: [...new Set(lfs)],
    encryptedFolders: Array.isArray(source.encryptedFolders)
      ? source.encryptedFolders.map((value) => String(value).trim()).filter(Boolean)
      : [...DEFAULT_SETTINGS.encryptedFolders],
    gitHttpProxy,
    mediaSizeThresholdMB: normalizePositiveNumber(source.mediaSizeThresholdMB, DEFAULT_SETTINGS.mediaSizeThresholdMB, 1024),
    mediaExcludePatterns: Array.isArray(source.mediaExcludePatterns)
      ? source.mediaExcludePatterns.map((value) => String(value).trim()).filter(Boolean)
      : [],
    mediaQualityFloorPsnr: normalizePositiveNumber(source.mediaQualityFloorPsnr, DEFAULT_SETTINGS.mediaQualityFloorPsnr, 60),
    mediaShowSavings: typeof source.mediaShowSavings === 'boolean' ? source.mediaShowSavings : DEFAULT_SETTINGS.mediaShowSavings
  } as GithubVaultSyncSettings;
  const changed = source.schemaVersion !== settings.schemaVersion
    || JSON.stringify(source.excludePatterns ?? []) !== JSON.stringify(settings.excludePatterns)
    || JSON.stringify(source.lfsPatterns ?? []) !== JSON.stringify(settings.lfsPatterns)
    || JSON.stringify(source.mediaExcludePatterns ?? []) !== JSON.stringify(settings.mediaExcludePatterns)
    || source.gitHttpProxy !== settings.gitHttpProxy
    || source.mediaSizeThresholdMB !== settings.mediaSizeThresholdMB
    || source.mediaQualityFloorPsnr !== settings.mediaQualityFloorPsnr
    || source.mediaShowSavings !== settings.mediaShowSavings;
  return { settings, changed };
}

export function normalizeHttpProxy(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return '';
  let parsed: URL;
  try { parsed = new URL(trimmed); } catch { throw new Error('Git HTTP 代理必须是完整 URL，例如 http://127.0.0.1:7897'); }
  if (!['http:', 'https:', 'socks5:', 'socks5h:'].includes(parsed.protocol)) {
    throw new Error('Git HTTP 代理只支持 http、https、socks5 或 socks5h');
  }
  if (parsed.username || parsed.password) throw new Error('代理 URL 不要包含用户名或密码；请使用本机代理配置');
  return parsed.toString().replace(/\/$/, '');
}

/**
 * Distinguish this plugin's settings from other plugins that may occupy the
 * legacy `github-vault-sync` folder (notably the community Gitless Vault Sync).
 */
export function isOwnPluginSettings(value: unknown): value is Partial<GithubVaultSyncSettings> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const candidate = value as Record<string, unknown>;
  const version = candidate.schemaVersion;
  if (typeof version !== 'number' || !Number.isInteger(version) || version < 1 || version > CURRENT_SETTINGS_SCHEMA) {
    return false;
  }
  if (!Array.isArray(candidate.lfsPatterns) || !candidate.lfsPatterns.every((item) => typeof item === 'string')) return false;
  if (!Array.isArray(candidate.excludePatterns) || !candidate.excludePatterns.every((item) => typeof item === 'string')) return false;
  return typeof candidate.conflictFolder === 'string'
    || typeof candidate.includeObsidian === 'boolean'
    || typeof candidate.encryptedSyncEnabled === 'boolean'
    || typeof candidate.autoSyncDelaySeconds === 'number';
}

/** Read-only check of the pre-v0.2.2 plugin folder; never modifies or deletes it. */
export async function readLegacyOwnSettings(vaultPath: string): Promise<Partial<GithubVaultSyncSettings> | null> {
  let raw: string;
  try {
    raw = await fs.readFile(pluginDataPath(vaultPath, LEGACY_PLUGIN_ID), 'utf8');
  } catch {
    return null;
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    return isOwnPluginSettings(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export async function loadInitialPluginSettings(
  vaultPath: string,
  loadCurrent: () => Promise<unknown>
): Promise<{ loaded: Partial<GithubVaultSyncSettings> | null; migratedFromLegacy: boolean }> {
  const current = await loadCurrent();
  if (current !== null && current !== undefined) {
    return { loaded: current as Partial<GithubVaultSyncSettings>, migratedFromLegacy: false };
  }
  const legacy = await readLegacyOwnSettings(vaultPath);
  return { loaded: legacy, migratedFromLegacy: legacy !== null };
}
