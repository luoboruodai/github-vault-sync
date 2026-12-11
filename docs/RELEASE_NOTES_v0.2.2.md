# GitHub Vault Sync v0.2.2 — 解决社区插件 ID 冲突与 LFS 上传进度增强

> **2026-12-11 · v0.2.2。** 桌面端 Obsidian 单一 ZIP 安装包；新插件 ID 为 `github-vault-sync-git-lfs`。已在 macOS Obsidian 1.15.1 完成基础宿主实测；**Windows 原生 Obsidian 图形界面尚未实测**（继续延期）。

## 中文

v0.2.2 修复了一个影响手动安装用户的关键问题：此前版本的插件 ID `github-vault-sync` 与 Obsidian 官方社区插件市场中的 **Gitless Vault Sync**（作者 Tushar，仓库 `triptu/markdown-github-sync`）撞 ID。当用户在 Obsidian 中检查插件更新时，自研的 GitHub Vault Sync 可能被当作旧版社区插件覆盖或删除。经核对官方 `community-plugins.json`，`github-vault-sync-git-lfs` 未被占用，自本版起作为本插件的唯一 ID。

### 修复与改进

- **插件 ID 解冲突**：`manifest.json` 的 `id` 改为 `github-vault-sync-git-lfs`；发布打包脚本 `scripts/release_archive.py` 直接读取 `manifest.json` 的 `id` 生成 ZIP 内目录前缀 `github-vault-sync-git-lfs/`，满足 Obsidian 对插件目录名与 `manifest.id` 一致的要求。
- **安全的旧配置自动迁移**：新目录首次启动（尚无 `data.json`）时，插件会只读检查 `.obsidian/plugins/github-vault-sync/data.json`。仅当其 JSON 明确符合本插件配置 schema（包含 `schemaVersion` 及 `lfsPatterns`／`excludePatterns` 等字段组合）时，才将其加载为初始设置并保存到 `github-vault-sync-git-lfs/data.json`。Gitless Vault Sync 的配置不会被导入；**旧目录及其中的文件绝不会被修改或删除**。
- **敏感文件与加密包兼容新旧 ID**：
  - `.obsidian/plugins/github-vault-sync-git-lfs/data.json` 与 `.obsidian/plugins/github-vault-sync/data.json` 均被强制排除在明文提交之外。
  - 加密配置包（`.github-vault-sync-encrypted/vault.gvs`）兼容新旧插件 ID 路径：多设备分批升级期间，从仍使用旧 ID 的设备恢复本插件配置时，会写入新 ID 目录，且不会覆盖旧目录中可能属于 Gitless Vault Sync 的配置。
- **Git LFS 上传进度与速率显示**：推送时设置 `GIT_LFS_PROGRESS` 与 `GIT_LFS_FORCE_PROGRESS`，解决非 TTY 环境下 Git LFS 隐藏进度条的问题；同步中心可显示 LFS 对象进度与实时传输速率（如 `2 MB/s`）。没有可靠计数时仍保持不确定进度，不虚构百分比。

### 升级说明

1. 备份 Vault 及旧目录中的 `data.json`（先确认旧目录 `manifest.json` 的 `name` 为 **GitHub Vault Sync**）。
2. 将 `github-vault-sync-0.2.2.zip` 解压到 `<Vault>/.obsidian/plugins/`，生成新的 `github-vault-sync-git-lfs/` 目录；**不要直接覆盖旧的 `github-vault-sync/` 目录**。
3. 重启 Obsidian，启用 **GitHub Vault Sync**（`github-vault-sync-git-lfs`），核对自动迁移的设置与仓库绑定。
4. 确认迁移无误后，在第三方插件列表中停用并移除旧的本插件副本（若该目录是你正在使用的 Gitless Vault Sync，请保留）。

详细步骤见[独立中文安装／升级指南](install/README.zh-CN.md)，ZIP 内也附有同一份中英说明。

### 验证状态

- 本机 `pnpm typecheck`、24 个测试文件／113 项测试、`pnpm build` 以及 `python3 scripts/release_archive.py verify` 全部通过。
- 新增回归测试覆盖：本插件旧配置迁移、拒绝导入 Gitless Vault Sync 配置、新旧插件 ID 的明文排除、跨新旧 ID 的加密包恢复、LFS 进度与速率解析、发布 ZIP 前缀与 `manifest.id` 一致性。
- 已在 macOS Obsidian 1.15.1 实测：以新 ID 启用与重载插件、保存配置（`data.json` 权限 `0600`）、识别 Git／Git LFS、只读拉取私有仓库并执行同步前检查，以及同步中心和 Windows 文件名修复确认弹窗正常渲染（仅点击取消，未修改笔记或执行上传）。LFS 实时速率显示需待下一次包含附件的真实上传观察。
- **Windows 原生 Obsidian GUI 尚未实测**。

## English

Earlier releases used the plugin ID `github-vault-sync`, which collides with the community plugin **Gitless Vault Sync** (`triptu/markdown-github-sync`) in the official Obsidian community directory. Obsidian's community plugin updater could mistake this manually installed plugin for that community plugin and overwrite or remove it. After checking the official `community-plugins.json`, `github-vault-sync-git-lfs` was confirmed unused and is now this plugin's ID.

### Fixes and improvements

- **Unique plugin ID and matching archive folder:** `manifest.json` now uses `"id": "github-vault-sync-git-lfs"`, and `scripts/release_archive.py` builds the ZIP member prefix from `manifest.json`'s `id` (`github-vault-sync-git-lfs/`) so the extracted folder matches `manifest.id`.
- **Safe legacy settings migration:** when the new plugin folder has no `data.json` on first load, the plugin reads `.obsidian/plugins/github-vault-sync/data.json` without modifying it. It imports and saves those settings under `github-vault-sync-git-lfs/data.json` **only if the JSON clearly matches this plugin's schema** (`schemaVersion` plus `lfsPatterns`/`excludePatterns` and plugin-specific fields). Gitless Vault Sync settings are rejected, and the legacy folder and its files are never modified or deleted.
- **Plaintext exclusions and encrypted bundles across both IDs:**
  - Both `.obsidian/plugins/github-vault-sync-git-lfs/data.json` and `.obsidian/plugins/github-vault-sync/data.json` are always excluded from plaintext sync.
  - The encrypted settings bundle accepts both the current and legacy plugin ID paths, so restoring own settings from a not-yet-upgraded device writes into the new plugin ID folder without overwriting a Gitless Vault Sync configuration in the legacy folder.
- **Git LFS upload progress and rate:** pushes now set `GIT_LFS_PROGRESS` and `GIT_LFS_FORCE_PROGRESS` so Git LFS reports progress even when spawned without a TTY. The sync view shows LFS object progress and transfer rate when reported, and stays indeterminate otherwise.

### Upgrade notes

1. Back up your vault and your existing `data.json` (verify the old folder's `manifest.json` has `"name": "GitHub Vault Sync"`).
2. Extract `github-vault-sync-0.2.2.zip` into `<Vault>/.obsidian/plugins/` to create `github-vault-sync-git-lfs/`; **do not overwrite the old `github-vault-sync/` folder in place**.
3. Restart Obsidian, enable **GitHub Vault Sync** (`github-vault-sync-git-lfs`), and verify the migrated settings and repository binding.
4. Disable and remove the old copy of GitHub Vault Sync once migration is confirmed; leave the legacy folder alone if you use Gitless Vault Sync.

The ZIP includes the same [standalone English guide](install/README.md) and its Chinese counterpart.

### Validation status

- Local `pnpm typecheck`, 24 test files / 113 tests, `pnpm build`, and `python3 scripts/release_archive.py verify` passed.
- Regression tests cover legacy settings migration, rejecting Gitless Vault Sync settings, plaintext exclusion for both plugin IDs, encrypted bundle restore across old/new IDs, LFS progress/rate parsing, and manifest-derived ZIP prefixes.
- Verified on macOS Obsidian 1.15.1: enabling and reloading the plugin under the new ID, saving settings (`data.json` mode `0600`), Git/Git LFS detection, read-only fetch and sync check against a private repository, and rendering of the Sync Center and Windows filename-repair confirmation dialog (cancelled without modifying notes or uploading). Live LFS transfer-rate display remains to be observed on the next real attachment upload.
- **Native Windows Obsidian GUI validation has not been performed.**
