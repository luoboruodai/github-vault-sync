# Project context | 项目接手指南

[English](#english) · [简体中文](#简体中文)

This is a **public, sanitized handoff** for the plugin source repository, not a copy of local development notes. The private `PROJECT.md`, local `AGENTS.md`, raw conversations, user vaults, cached data, logs, credentials, backups, and unpublished engineering assets are deliberately excluded. Treat this file and the linked public sources as context, not authorization to operate on a user's vault or publish a new release.

## English

### Purpose and current baseline

GitHub Vault Sync is an Obsidian **desktop** plugin that synchronizes a vault to a **separate private GitHub repository** through local Git and Git LFS. Its design goal is multi-device continuity without silently deciding which device's notes win. The public plugin repository is **not** the destination for anyone's notes. v0.2.3 is the latest published software release in this handoff.

- Save edits, inspect a read-only preview, choose the direction or resolve individual conflicts, then explicitly confirm the operation. Periodic checks notify; they do not upload automatically.
- Ordinary vault files and configured attachments use Git/LFS. Sensitive plugin settings are excluded from plaintext commits; when encrypted settings sync is enabled, the private vault repository stores an AES-256-GCM encrypted bundle. The recovery key stays local and needs a separate safe backup.
- **Plugin ID (v0.2.2):** `manifest.json` uses `"id": "github-vault-sync-git-lfs"` because the former ID `github-vault-sync` collides with the community plugin Gitless Vault Sync (`triptu/markdown-github-sync`). On first load without a new `data.json`, the plugin read-only checks `.obsidian/plugins/github-vault-sync/data.json` and migrates it only if it matches this plugin's settings schema; the legacy directory is never modified or deleted. Both IDs' `data.json` paths are excluded from plaintext sync, and encrypted bundles accept both IDs.
- v0.2.2 also enables `GIT_LFS_PROGRESS` / `GIT_LFS_FORCE_PROGRESS` during push so the UI can show Git LFS object progress and transfer rate when Git LFS reports them.
- **Incremental batched upload (v0.2.3):** full-vault uploads stage only paths that differ from the remote and process at most 500 files or 256 MiB per batch. Fast-forward uploads push each batch; diverged branches retain local merge and conflict review. Identical remote content is skipped, and a successful upload clears only the Git index without deleting notes.
- Media optimization introduced in v0.2.0 only **suggests** manual conversion commands. It does not convert, delete, relink, or upload media on its own. Remote repository delete-and-recreate is a separate destructive, confirmation-gated action; it is never part of routine sync.
- Windows filename repair introduced in v0.2.1 is also confirmation-gated: it converts forbidden characters to full-width equivalents through Obsidian's rename API, updates links, checks collisions and writes a rollback log before re-previewing.

### Where to work

| Task | Source of truth |
| --- | --- |
| Obsidian entry point, settings and confirmation UI | `src/main.ts`, `src/settings.ts`, `src/settings-tabs.ts` |
| Preview, selected-note scope and sync orchestration | `src/sync-preview.ts`, `src/current-note.ts`, `src/sync-engine.ts` |
| Local Git/LFS and GitHub API | `src/git.ts`, `src/github.ts`, `src/migration.ts` |
| Path rules, sensitive-content boundaries and encrypted recovery | `src/policy.ts`, `src/utils.ts`, `src/encrypted-bundle.ts` |
| Windows filename repair planning | `src/path-repair.ts` |
| Media suggestions and guarded remote rebuild | `src/media-scan.ts`, `src/rebuild.ts` |
| Tests, package and user-facing limits | `tests/`, `scripts/release_archive.py`, `docs/RELEASE_NOTES_v0.2.3.md`, `docs/VALIDATION_v0.2.1.md` |

See [development history](docs/PROJECT_HISTORY.md) for the **edited public chronology**, [v0.2.3 release notes](docs/RELEASE_NOTES_v0.2.3.md) for shipped changes, and [installation instructions](docs/install/README.md) for the packaged guides. The three [UI-motion examples](README.md#ui-motion-tour-v013) contain representative sample data; they are not recordings of a real user vault.

### Reproduce and change safely

```bash
pnpm install --frozen-lockfile
pnpm typecheck
pnpm test
pnpm build
```

The build outputs an ignored root `main.js`. Run tests with **temporary/synthetic vaults and local bare Git repositories**, not a user's working vault. The release ZIP is allowlisted (`manifest.json`, `main.js`, `styles.css`, and two standalone install guides) under a top-level prefix read from `manifest.json`'s `id` (`github-vault-sync-git-lfs/`); `python3 scripts/release_archive.py build` and `python3 scripts/release_archive.py verify` check the versioned archive in `releases/` against current sources. Never re-label or overwrite an already published ZIP or tag: prepare a new version and verify its own package, CI, and download.

### Known boundaries and useful next checks

- For v0.2.3, TypeScript, 24 test files / 115 tests, the production build and ZIP verification passed on macOS. Basic host checks in macOS Obsidian 1.15.1 covered v0.2.2 (enable/reload, settings save, Git/LFS detection, read-only remote check, Sync Center and filename-repair confirmation dialogs). **Native Windows Obsidian GUI acceptance has not been performed and remains deferred.** Refer to [v0.2.3 release notes](docs/RELEASE_NOTES_v0.2.3.md) and [validation details](docs/VALIDATION_v0.2.1.md) rather than transferring earlier host results to a future commit.
- After an actual private-vault repository rebuild, another device must first back up its old clone, clone again, hydrate LFS objects, and verify its plugin binding and recovery key. Publishing the plugin does not perform this work.
- Further engineering candidates already described in [development history](docs/PROJECT_HISTORY.md#6-已知边界与后续开发建议) include checking that backups of conflicted LFS attachments contain hydrated data, and improving recovery ergonomics for simultaneous encrypted-settings changes. These are **not shipped promises**.
- Never commit local `data.json`, vault notes, credential material, full cache or logs, absolute home paths, company/customer artifacts, original conversation exports, screenshots of real data, or private design/source assets. A synthetic test fixture is not evidence that a real vault is safe to upload. Preserve the preview/confirmation, remote-change rejection, conflict backup and secret-exclusion tests when changing sync behavior.

## 简体中文

### 初衷与当前基线

GitHub Vault Sync 是用本机 Git/Git LFS 将 Obsidian **桌面端** Vault 同步至**单独的私有 GitHub 仓库**的插件。设计初衷是多设备持续使用，同时不替用户静默决定哪台设备的笔记优先。**公开插件源码仓库绝不是笔记数据仓库。** 本交接以已发布 v0.2.3 为软件基线。

- 先保存修改、只读预览、选择方向或逐项处理冲突，最后明确确认；定时检查只提醒、不自动上传。
- 常规笔记及附件通过 Git/LFS；敏感插件配置不明文提交。启用加密配置同步后，私有 Vault 仓库只保存 AES-256-GCM 密文包，恢复密钥留在本机并须另做安全备份。
- **插件 ID（v0.2.2）：**`manifest.json` 的 `id` 为 `github-vault-sync-git-lfs`，因为旧 ID `github-vault-sync` 与社区插件 Gitless Vault Sync（`triptu/markdown-github-sync`）冲突。新 ID 首次启动且尚无 `data.json` 时，插件会只读检查 `.obsidian/plugins/github-vault-sync/data.json`，仅在其明确符合本插件配置 schema 时才迁移；旧目录及其文件绝不会被修改或删除。新旧 ID 的 `data.json` 均被排除在明文同步之外，加密配置包兼容新旧 ID。
- v0.2.2 在推送时启用 `GIT_LFS_PROGRESS` 与 `GIT_LFS_FORCE_PROGRESS`，在 Git LFS 报告进度时显示对象进度与传输速率。
- **差异分批上传（v0.2.3）：**全库上传只暂存相对远端有差异的路径，每批最多 500 个文件或 256 MiB；可快进时逐批推送，分叉时保留本地合并和冲突审阅。远端相同内容不重复处理，成功后仅清空 Git 暂存区，不删除笔记。
- v0.2.0 引入的媒体优化仅建议手动转换命令，不自动转换、删除、修改笔记链接或上传。远端删库同名重建为独立的高风险确认流程，不属于常规同步。
- v0.2.1 引入的 Windows 文件名修复同样需要用户确认：通过 Obsidian 重命名 API 修改文件并更新链接，检查重名并保存恢复日志，然后重新预览。

### 源码入口与验证

上方模块表适用于两种语言。阅读顺序：本交接 → [公开脱敏开发历程](docs/PROJECT_HISTORY.md) → [v0.2.3 发布说明](docs/RELEASE_NOTES_v0.2.3.md) → 对应源码和测试。安装与版本变化见[独立中文安装指南](docs/install/README.zh-CN.md)及[发布说明](docs/RELEASE_NOTES_v0.2.3.md)。README 中的界面动效是示意数据，并非真实笔记库录屏。

按上方四条命令完成依赖安装、类型检查、测试和构建。**只在合成测试库和临时本地 Git 裸仓库**验证；不要以真实工作 Vault 跑回归。根目录构建产物 `main.js` 被忽略。发布 ZIP 是固定白名单包，顶层目录由 `manifest.json` 的 `id` 生成（`github-vault-sync-git-lfs/`）；`python3 scripts/release_archive.py build` 与 `verify` 会针对当前源码构建并校验 `releases/` 下对应版本的包。不覆盖已发布的旧 Tag／附件，也不要把旧 CI 结果当作新提交的验证。

### 后续开发边界

v0.2.3 已在 macOS 通过类型检查、24 个文件／115 项测试、生产构建和 ZIP 校验；此前 macOS Obsidian 1.15.1 基础宿主实测覆盖 v0.2.2（启用／重载、配置保存、Git/LFS 识别、只读远端检查、同步中心与文件名修复确认弹窗）；**Windows 原生 Obsidian GUI 尚未实测**。真实私有仓库重建后的第二设备需先备份旧克隆、重新克隆、拉取 LFS，并核对绑定和恢复密钥；插件发布不能替代这一步。LFS 冲突附件备份是否已水合、两设备同时改动加密配置的恢复体验，是[历史文档](docs/PROJECT_HISTORY.md#6-已知边界与后续开发建议)中的候选方向，不是现有保证。

不要把本机 `PROJECT.md`、私有 `AGENTS.md`、Vault 笔记、`data.json`、缓存／日志、令牌／恢复密钥、本机绝对路径、公司及客户资料、原始聊天／真实截图或工程素材提交到公开仓库。修改同步流程时要保留预览确认、远端变化拒绝旧授权、冲突备份与明文敏感文件排除的测试。**阅读本文件不构成操作用户 Vault 或发布新版本的授权。**
