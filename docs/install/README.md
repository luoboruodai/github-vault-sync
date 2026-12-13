# GitHub Vault Sync v0.2.3 — Install and upgrade

[简体中文](README.zh-CN.md)

This ZIP contains the complete Obsidian desktop plugin and these instructions. **Back up your vault before installing or upgrading.** It does not contain your settings, credentials or notes.

## Requirements

- Obsidian **desktop 1.13.0 or later**; Windows and macOS use the same ZIP. Mobile is not supported. Linux desktop is supported by the code but has not received native-host acceptance for this release.
- Install system **Git**, plus **Git LFS** before syncing attachments matched by the LFS rules. These are separate prerequisites, not included in the ZIP. Node.js, npm and pnpm are not needed to run the plugin.
- Use your own **separate private GitHub repository** for the vault. Do not bind the public plugin source repository as your vault repository.

## Important: plugin ID changed in v0.2.2

Earlier versions used the plugin ID `github-vault-sync`, which collides with the community plugin **Gitless Vault Sync** (`triptu/markdown-github-sync`). When Obsidian checked community plugins for updates, it could treat a manually installed GitHub Vault Sync as that community plugin and overwrite or remove it.

Starting with **v0.2.2**, this plugin's ID and install folder are **`github-vault-sync-git-lfs`**. Obsidian requires the folder name inside `.obsidian/plugins/` to match `manifest.json`'s `id`.

## First installation

1. Save open notes, back up the vault, and exit Obsidian normally.
2. Extract this ZIP into `<Vault>/.obsidian/plugins/`. The ZIP already has a single `github-vault-sync-git-lfs/` folder. The installed layout must be:

   ```text
   <Vault>/.obsidian/plugins/github-vault-sync-git-lfs/manifest.json
   <Vault>/.obsidian/plugins/github-vault-sync-git-lfs/main.js
   <Vault>/.obsidian/plugins/github-vault-sync-git-lfs/styles.css
   ```

   Avoid an extra `github-vault-sync-git-lfs/github-vault-sync-git-lfs/` nesting. The two README files are optional instructions, not runtime dependencies.
3. Open Obsidian, enable **GitHub Vault Sync** in **Settings → Community plugins**, then open its settings and confirm **v0.2.3**.
4. Connect with credentials scoped to your private vault repository and review the initial binding plan. Keep PATs and recovery keys out of chats and the public source repository.

On Windows the destination is typically `%USERPROFILE%\Documents\YourVault\.obsidian\plugins\github-vault-sync-git-lfs\`; substitute your actual vault path.

## Upgrade from v0.2.1 or earlier

1. Save notes and exit Obsidian normally; do not use a reload action that discards edits.
2. Back up the current plugin files **and its local `data.json` outside the vault**, with access limited to your OS user account. Check `<Vault>/.obsidian/plugins/github-vault-sync/manifest.json` first: only copy settings if its `name` is **GitHub Vault Sync**, not **Gitless Vault Sync**.
3. Extract this ZIP into `<Vault>/.obsidian/plugins/` so it creates a **new** `github-vault-sync-git-lfs/` folder. **Do not overwrite the old `github-vault-sync/` folder in place**, and do not delete or replace any existing `data.json`.
4. Reopen Obsidian and enable **GitHub Vault Sync** (`github-vault-sync-git-lfs`). If the new folder has no `data.json` yet, the plugin checks `.obsidian/plugins/github-vault-sync/data.json` read-only. **Only when that JSON clearly matches this plugin's settings schema** (`schemaVersion` together with `lfsPatterns`/`excludePatterns` and plugin-specific fields) is it loaded as the initial configuration and saved under `github-vault-sync-git-lfs/data.json`. A Gitless Vault Sync configuration is never imported, and the old folder and its files are never modified or deleted.
5. In **Settings → Community plugins**, verify v0.2.3 is running and your repository binding is intact. If the old `github-vault-sync` entry was an earlier copy of GitHub Vault Sync, disable and remove that old copy after confirming your settings migrated; leave it alone if you use Gitless Vault Sync.
6. Upgrade-related file or encrypted-bundle changes are not permission to upload. Encrypted settings bundles remain compatible with devices still on the old plugin ID: restoring own settings from an older device writes them into `github-vault-sync-git-lfs/data.json`. Preview local and remote differences before syncing, especially when the encrypted bundle changed on both devices.

## Preview-first sync and recovery

- **Preview and sync** requires an explicit confirmation. Automatic checks notify you of differences; they do not automatically upload the vault. Conflict preferences apply only to Markdown paths changed on both sides; attachments and plugin/configuration files require separate review.
- During upload, Git LFS object progress and transfer rate are shown when Git LFS reports them (via `GIT_LFS_PROGRESS` and `GIT_LFS_FORCE_PROGRESS`); when no reliable count is available, the indicator stays indeterminate rather than inventing a percentage.
- If a preview reports Windows-incompatible filenames, choose **Repair and preview again** to rename them with Obsidian's API and update note links. Repair is opt-in, refuses colliding targets, writes a rollback log and never uploads or merges by itself.
- Media optimization only suggests commands; it never blocks sync or converts files by itself. If you choose to run them, install the documented Pillow/AVIF, Ghostscript and FFmpeg dependencies, keep a cold backup, inspect the outputs and update note links yourself.
- Both `.obsidian/plugins/github-vault-sync-git-lfs/data.json` and `.obsidian/plugins/github-vault-sync/data.json` are always excluded from plaintext commits.
- On a second device, bind the same private repository and obtain the remote encrypted bundle before creating a new local snapshot. Import your recovery key locally and review the restore action; do not upload an empty bundle over the remote one.
- Keep the recovery key securely **outside the vault and GitHub**. Restoring encrypted settings first makes a backup and preserves this device's login by default. Review any downloaded executable plugin code and restart Obsidian after an approved restore.
- If startup fails after upgrading, exit Obsidian normally before restoring the saved installation files. Restore settings only from your own verified backup and never discard newer user edits merely to make a version number match.

## Verified scope and limitations

v0.2.3 passed local TypeScript checks, 24 test files / 115 tests, a production build, and release ZIP member/CRC verification on macOS. v0.2.3 uploads only paths that differ from the remote, batches them by file count and size, and clears only the Git index after success. Basic host checks in macOS Obsidian 1.15.1 were completed for v0.2.2 (plugin enable/reload, settings save, Git/LFS detection, read-only remote check, and Sync Center / filename-repair confirmation dialogs). **Native Windows Obsidian GUI acceptance has not been performed and remains deferred.** Windows CI checks the build and tests, not the native Obsidian GUI. Corporate/authenticated proxy networks and full multi-device attachment/restore scenarios remain environment-dependent and are not claimed as fully validated.

The videos and engineering records are **online-only**, deliberately excluded from this installation ZIP:

- [Versioned UI tour and full guide (online)](https://github.com/luoboruodai/github-vault-sync/blob/v0.2.3/README.md)
- [v0.2.3 Release notes (online)](https://github.com/luoboruodai/github-vault-sync/blob/v0.2.3/docs/RELEASE_NOTES_v0.2.3.md)
- [v0.2.3 Release (online)](https://github.com/luoboruodai/github-vault-sync/releases/tag/v0.2.3)

Download `github-vault-sync-0.2.3.zip` from that Release. GitHub's automatic **Source code** archives omit the built runtime and are not installable plugin packages.
