# GitHub Vault Sync (Git LFS)

[English](README.md) · [简体中文](README.zh-CN.md)

[![Desktop CI](https://github.com/luoboruodai/github-vault-sync/actions/workflows/ci.yml/badge.svg)](https://github.com/luoboruodai/github-vault-sync/actions/workflows/ci.yml) · [Latest release: 0.2.3](https://github.com/luoboruodai/github-vault-sync/releases/tag/0.2.3) · [License: MIT](LICENSE)

> **Preview first. Decide what syncs. Keep your notes in your own private repository.**
>
> An Obsidian desktop plugin for multi-device GitHub + Git LFS vault sync, with conflict review and optional encrypted settings backup. This **public source repository** is not a destination for your notes or credentials.

[**Download v0.2.3 installation ZIP**](https://github.com/luoboruodai/github-vault-sync/releases/download/0.2.3/github-vault-sync-0.2.3.zip) · [Install / upgrade guide](docs/install/README.md) · [Release notes](docs/RELEASE_NOTES_v0.2.3.md) · [Developer handoff](PROJECT_CONTEXT.md)

**Requires:** Obsidian desktop 1.13.0+, Git, and Git LFS for matching attachments. Windows and macOS are supported; Linux desktop is also supported. Mobile is not supported. The published ZIP is a manual install; GitHub's automatic “Source code” archives are **not** installable plugins.

![Illustrative preview–resolve–confirm workflow; the public plugin repository is separate from your private notes](docs/images/preview-first-workflow.svg)

*Conceptual workflow, not a screenshot or an automatic upload.*

### Why use it?

- **Review before writing:** see notes, attachments, settings and other files in a read-only preview; choose a direction or resolve conflicts before confirming.
- **Keep control:** periodic checks notify but never silently upload. Changes after preview invalidate the old approval.
- **Protect sensitive settings:** exclude plaintext credentials and, when enabled, back up exceptional settings as an encrypted bundle in your **private** vault repository; store the recovery key separately.
- **Plan media savings:** v0.2.1 suggests guarded, manual conversion commands; it does not convert files or change note links for you.
- **Repair unsafe filenames explicitly:** when a preview finds Windows-incompatible names, v0.2.1+ offers a confirmation dialog; approved repairs use Obsidian's rename API, update links, check collisions and save rollback logs before re-previewing.
- **Distinct plugin ID (v0.2.2):** the plugin ID is now `github-vault-sync-git-lfs`, resolving the collision with the community plugin Gitless Vault Sync (`github-vault-sync`) that caused Obsidian updates to overwrite manual installs.

**Current release: 0.2.3 (December 11, 2026).** See the [0.2.3 release notes](docs/RELEASE_NOTES_v0.2.3.md) and [validation and limitations](docs/VALIDATION_v0.2.1.md); native Windows Obsidian GUI acceptance remains deferred. Interface examples below use sample data rather than recordings of a real vault.

## Install the 0.2.3 release

0.2.2 resolved the community plugin ID collision (`github-vault-sync` → `github-vault-sync-git-lfs`), safely migrated legacy settings, and added Git LFS upload rate reporting; 0.2.3 prepares the metadata, MIT license, and standalone release assets for the Obsidian Community directory. See the [release notes](docs/RELEASE_NOTES_v0.2.3.md) and [standalone install/upgrade guide](docs/install/README.md).

1. Back up your Obsidian vault. Install Git; install Git LFS before syncing images or other attachments matched by the plugin's LFS rules.
2. Open this project's GitHub **Releases** page and download `github-vault-sync-0.2.3.zip` (the release also provides standalone `main.js`, `manifest.json`, and `styles.css` for Obsidian's built-in installer; the ZIP is kept in [`releases/github-vault-sync-0.2.3.zip`](releases/github-vault-sync-0.2.3.zip)). GitHub’s automatic “Source code (zip/tar.gz)” downloads are **not** installable plugin bundles because the project root omits the compiled `main.js`.
3. Save your notes and exit Obsidian normally, then extract the ZIP into `<Vault>/.obsidian/plugins/`. The resulting files must be:

   ```text
   <Vault>/.obsidian/plugins/github-vault-sync-git-lfs/manifest.json
   <Vault>/.obsidian/plugins/github-vault-sync-git-lfs/main.js
   <Vault>/.obsidian/plugins/github-vault-sync-git-lfs/styles.css
   ```

   On Windows, a typical destination is `C:\Users\<you>\Documents\YourVault\.obsidian\plugins\github-vault-sync-git-lfs\`; on macOS, it is `<Vault>/.obsidian/plugins/github-vault-sync-git-lfs/`. **Upgrading from v0.2.1 or earlier:** extract into the new `github-vault-sync-git-lfs/` folder rather than overwriting the old `github-vault-sync/` folder. On first load, if no new `data.json` exists, the plugin read-only checks `.obsidian/plugins/github-vault-sync/data.json` and imports it **only if it matches this plugin's settings schema**; the old folder is never modified or deleted.

   Avoid an extra nested `github-vault-sync-git-lfs/github-vault-sync-git-lfs/` directory. The ZIP already contains every plugin file and bilingual setup instructions: no separate Release downloads, Node.js, or pnpm are needed for manual installation. Git and, where applicable, Git LFS remain separate **system prerequisites**. The ZIP contains no tokens, recovery keys, or personal vault data.
4. Open Obsidian again. In **Settings → Community plugins**, enable **GitHub Vault Sync** (`github-vault-sync-git-lfs`). Requires Obsidian desktop **1.13.0+** on **Windows or macOS** (Linux desktop is also supported); mobile Obsidian is not supported. The same ZIP is used for both Windows and macOS.

If you already use a local pre-release labeled `0.4.0`, public `0.1.0` was the **first public release**; `0.2.3` continues that public series and is not a downgrade or upgrade of the internal `0.4.0` build. Back up your vault before any manual replacement.

## Connect your own private vault repository

1. In plugin settings, connect GitHub using a repository-scoped personal access token (PAT) with read/write permission for **your private vault repository**. Do not paste the PAT into this public repository or a chat. Browser Device Flow is available if you supply your own GitHub OAuth App Client ID.
2. Create or bind an **existing private vault repository** in the plugin. Select the intended `main` branch and review the first-binding preview. This public plugin repository is **not** the vault repository.
3. Keep a separate local vault backup. Do not run another actively configured vault-sync plugin against the same files at the same time.

## Synchronize notes safely

Select **Preview and sync** in plugin settings or the Sync Center. Before any upload, the plugin compares the local working tree and fetched remote commit, grouping changes in this order: (1) Markdown notes, (2) note-folder attachments, (3) Obsidian plugin/settings and encrypted snapshots, (4) other files. A note changed on both devices can be viewed side by side.

**Choose one conflict policy for that run:** prefer this device, prefer the repository, or review each note. The priority applies **only when the same Markdown path changed on both sides**. Independent changes are merged; plugin configurations, encrypted archives, and binary attachments require file-level review. The losing Markdown version is saved locally under `.github-vault-sync-conflicts/`, which is not uploaded. File times can help review, but clock times do not prove which text is newest. If local content or the remote commit changes after preview, the plugin rejects the stale approval and asks you to preview again. No force push is performed.

Progress shows verified staging file counts and Git/LFS object progress plus transfer rate where Git/LFS reports it (using `GIT_LFS_PROGRESS` and `GIT_LFS_FORCE_PROGRESS`); otherwise the transfer indicator remains indeterminate rather than inventing a percentage. **Timely checking** notices local changes after a configurable delay (default 90 seconds) and checks GitHub every five minutes. It **never uploads without your explicit preview and confirmation**.

## Media optimization before upload (v0.2.1)

During a full sync preview, v0.2.1 lists included PNG/JPG/JPEG, PDF, MP4, and GIF files larger than the configurable threshold. These suggestions **never block synchronization**, and the plugin does not execute the conversions. The **Media optimization** settings page controls the threshold (default 2 MB), media-only glob exclusions, the image PSNR floor (default 35 dB), and whether estimated savings are shown.

Each finding has a **Copy conversion command** action, and **Copy all conversion commands** copies every finding, including entries on later pages. A successful batch copy immediately updates the visible buttons and entries loaded afterward; scrolling to the end loads 30 more findings and updates the displayed count. Run the copied commands from the vault root in a terminal; on Windows use Git Bash. Images require Pillow and `pillow-avif-plugin`, PDFs require Ghostscript, MP4 commands require FFmpeg with `libsvtav1`, and GIF commands require FFmpeg with `libwebp`. PNG starts at AVIF q70 and JPG at q60; the command then tries higher quality steps through q100 until the configured PSNR floor is met. If the floor still cannot be met, it leaves no converted file. Existing destinations are not overwritten, and colliding output names receive a short hash.

PDF commands use Ghostscript `/ebook`, MP4 commands use AV1, and GIF commands produce animated WebP. Estimated savings are projections from the measured vault samples, not guarantees for a particular file. Lossy replacement is irreversible: keep a cold backup, inspect the generated files, update note links yourself, and open a fresh sync preview afterward. AVIF is included in the default Git LFS rules and is added once when migrating pre-0.2.1 settings.

Advanced settings also include a **Remote rebuild checklist**. It only displays the current private repository and the required backup, history-optimization, and second-device pause checks; it never deletes or recreates a repository.

The **Account & repository** page also includes **Remote delete-and-recreate**. It first reads the remote state and creates and verifies a Git bundle outside the vault. The dangerous action stays disabled until the user confirms the cold backup and desired history, the second-device pause, permanent Git/LFS history loss, and the exact `owner/repo`. Only then does it delete the repository, verify the 404, recreate it privately with the original issues/wiki settings, force-push the current local history, and verify the resulting remote SHA. A failure after deletion never automatically retries deletion; inspect the reported stage and recover from the bundle or the current repository instead. On the other device, back up the old clone, clone the rebuilt repository again and run `git lfs pull`; verify the plugin binding and recovery key before resuming two-device sync.

## Encrypted plugin settings and recovery key

Plugin `data.json` (including both `.obsidian/plugins/github-vault-sync-git-lfs/data.json` and the legacy `.obsidian/plugins/github-vault-sync/data.json`), credential dotfiles, and explicitly excluded exceptional plugin directories are **never committed as plaintext**. If enabled, client-side AES-256-GCM encryption stores their backed-up contents in `.github-vault-sync-encrypted/vault.gvs`, compatible with devices still using the legacy plugin ID. The encryption key is local only. Open **View and copy recovery key** to reveal it in a modal and copy it; closing the modal hides the displayed value. Keep an independent, secure copy **outside your vault and outside GitHub**. Anyone with both the encrypted repository and the key can decrypt its plugin credentials; losing the key makes the encrypted copy unrecoverable.

On another desktop device, install this plugin, bind the same private repository, import the recovery key locally, pull the encrypted bundle, then choose **Restore encrypted settings**. New recovery keys and restore backups default to the current user’s `Library/Application Support/github-vault-sync-backups/` on macOS, `%APPDATA%\github-vault-sync-backups\` on Windows, and the XDG user data directory on Linux. Keep the Vault and its local `data.json` protected by your OS account permissions; Windows ACLs are not equivalent to Unix `chmod`. Restoration first backs up files that would be overwritten and preserves the current device's GitHub login by default. Restart Obsidian afterward. Incoming encrypted or executable plugin changes pause automatic processing until reviewed.

## Cross-platform verification

The macOS/Windows CI runs TypeScript checks, temporary local Git/Git LFS integration tests, and a production build. **Release-tag CI also checks that the ZIP matches the built files; `main`/PR development builds do not require an unreleased ZIP.** This is not a Windows Obsidian GUI session or a guarantee for every third-party theme or Git installation. 0.2.2/0.2.3 passed local TypeScript checks, 24 test files / 113 tests, a production build and ZIP verification on macOS, plus basic host checks in macOS Obsidian 1.15.1; native Windows Obsidian GUI acceptance remains deferred. See the [0.2.3 release notes](docs/RELEASE_NOTES_v0.2.3.md) and [validation scope](docs/VALIDATION_v0.2.1.md); report host-specific issues with the Obsidian version, OS, and non-secret diagnostic details. No real vault or GitHub token is used in CI.

## UI motion tour (v0.1.3)

These v0.1.3 **illustrative UI-motion demos** use the plugin stylesheet and representative settings/preview markup with sample data. They show state changes, preview-first conflict review, and encrypted-settings boundaries; they are not recordings of a live Obsidian session and do not perform a sync. The approved videos are H.264 MP4 files at 1280×720 and 30 fps. On GitHub, use the direct MP4 links; viewers that allow HTML video may also show the inline player.

[![Illustrative v0.1.3 preview dialog with sample notes and files, not a live vault screenshot](docs/images/preview-demo-v0.1.3.png)](docs/media/safe-sync-a-preview.mp4)

*Frame from the approved v0.1.3 motion demo; click to play the MP4. Sample data only.*

### Status flow: local changes → remote check → preview → complete

[Watch the status-flow MP4](docs/media/overview-b-status-flow.mp4) · 4.8s

<video controls preload="metadata" width="720" style="max-width:100%;height:auto">
  <source src="docs/media/overview-b-status-flow.mp4" type="video/mp4">
  Video playback is not supported in this viewer; use the link above.
</video>

### Preview → choose → confirm

[Watch the preview-flow MP4](docs/media/safe-sync-a-preview.mp4) · 7.2s

<video controls preload="metadata" width="720" style="max-width:100%;height:auto">
  <source src="docs/media/safe-sync-a-preview.mp4" type="video/mp4">
  Video playback is not supported in this viewer; use the link above.
</video>

### Encrypted-settings boundary

[Watch the encrypted-boundary MP4](docs/media/recovery-c-encrypted-boundary.mp4) · 4.8s

<video controls preload="metadata" width="720" style="max-width:100%;height:auto">
  <source src="docs/media/recovery-c-encrypted-boundary.mp4" type="video/mp4">
  Video playback is not supported in this viewer; use the link above.
</video>

## Share this project

A [short, bilingual project introduction](docs/SHARE.md) is available to share alongside the 0.2.3 installation link. Its interface media uses synthetic examples; do not publish your own vault or credentials when sharing the project.

## Develop and contribute

Start with the [public bilingual handoff](PROJECT_CONTEXT.md) and [development history](docs/PROJECT_HISTORY.md), then run the type check, tests and build below. Bug reports and patches are welcome through [Issues](https://github.com/luoboruodai/github-vault-sync/issues); include your OS and Obsidian version, reproduction steps, and **redacted** diagnostics. Never attach a real vault, credentials, recovery key or private repository data. Native Windows Obsidian GUI coverage remains a useful next validation target.

## Build from source

```bash
pnpm install --frozen-lockfile
pnpm typecheck
pnpm test
pnpm build
```

The build creates `main.js` in the project root; release maintainers can run `python scripts/release_archive.py build` to create and verify the allowlisted ZIP (its top-level folder is derived from `manifest.json`'s `id`, `github-vault-sync-git-lfs/`). The ZIP uses the independent bilingual guides under `docs/install/`, not these repository READMEs; its online video/documentation links point to the release tag. Only `manifest.json`, `main.js`, and `styles.css` belong in an installed plugin folder. For the ready-to-install package use the [release ZIP](releases/github-vault-sync-0.2.3.zip) instead. Start with [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md) for an English/Chinese, privacy-reviewed handoff; use the [public development history](docs/PROJECT_HISTORY.md) for decisions, testing notes and a summarized chronology. Private project notes and raw conversations are not published.

## Security note

A private repository is not an encryption key or an offline backup. Review changes before upload, respect Git LFS limits, and keep your recovery key outside both repositories. The current source scan is heuristic, not a formal guarantee that arbitrary notes or third-party plugin code cannot contain secrets. This project does not transmit your vault to the public plugin repository.

## Privacy, network, and file access disclosures

- **Account required:** a GitHub account and a personal access token (or your own GitHub OAuth App for Device Flow) with access to the private repository you bind are required to sync. Credentials are stored only in the vault's local `.obsidian/plugins/github-vault-sync-git-lfs/data.json` (never committed in plaintext).
- **Network use:** the plugin contacts only GitHub — `api.github.com` for authentication and repository metadata, and your configured GitHub remote over HTTPS for Git and Git LFS fetch/push operations. It contains no analytics, telemetry, ads, or third-party tracking.
- **Files outside the vault:** the plugin runs your locally installed `git` and `git-lfs` executables. It stores rollback logs, restore backups, optional recovery-key files, and pre-rebuild Git bundles in your OS user data directory (`~/Library/Application Support/github-vault-sync-backups/` on macOS, `%APPDATA%\github-vault-sync-backups\` on Windows, `$XDG_DATA_HOME/github-vault-sync-backups` on Linux), and writes short-lived `GIT_ASKPASS` / `GIT_LFS_PROGRESS` helper files in the OS temporary directory during Git operations, removing them when the command finishes.
- **Cost:** the plugin is free and open-source under the [MIT License](LICENSE). GitHub accounts and Git LFS storage/bandwidth are subject to GitHub's own free quotas and paid plans.
