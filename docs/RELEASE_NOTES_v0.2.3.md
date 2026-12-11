# GitHub Vault Sync (Git LFS) v0.2.3 — 社区目录上架准备

> **2026-12-11 · v0.2.3。** 插件 ID 保持 `github-vault-sync-git-lfs`，显示名称调整为 **GitHub Vault Sync (Git LFS)**。本版不改变 v0.2.2 的同步逻辑；主要补齐 Obsidian 官方社区目录（community.obsidian.md）所需的元数据、许可证、独立运行附件与政策披露。**Windows 原生 Obsidian 图形界面尚未实测**（继续延期）。

## 中文

### 变化

- **显示名称区分**：`manifest.json` 的 `name` 改为 `GitHub Vault Sync (Git LFS)`，与社区已有插件 `GitHub Vault Sync (Desktop)` 区分；插件 ID `github-vault-sync-git-lfs` 不变，v0.2.2 用户可直接覆盖升级。
- **开源许可**：新增 MIT `LICENSE`，并在 `package.json` 中标注 `"license": "MIT"`。
- **上架元数据与附件**：`manifest.json` 增加 `authorUrl`，`description` 按官方风格精简；Release 标签使用与 `manifest.version` 完全一致的 `0.2.3`，除安装 ZIP 外同时单独上传 `main.js`、`manifest.json`、`styles.css`。
- **隐私与网络披露**：README 明确说明插件需要 GitHub 账号／令牌、仅连接 GitHub 服务（`api.github.com` 及用户配置的 Git/LFS 远端）、不收集遥测，以及为备份／回滚和调用本机 Git 所需访问的 Vault 外路径。
- **CI**：标签构建校验同时覆盖 `v*` 与 `x.y.z` 格式的版本标签。

### 验证状态

- 本机 `pnpm typecheck`、24 个测试文件／113 项测试、`pnpm build` 以及 `python3 scripts/release_archive.py verify` 通过；插件运行代码与 v0.2.2 一致。
- macOS Obsidian 1.15.1 基础宿主实测已在 v0.2.2 完成；**Windows 原生 Obsidian GUI 尚未实测**。

## English

### Changes

- **Distinct display name:** `manifest.json` now uses `GitHub Vault Sync (Git LFS)` to distinguish the plugin from the existing `GitHub Vault Sync (Desktop)` entry. The plugin ID remains `github-vault-sync-git-lfs`, so v0.2.2 installs upgrade in place.
- **License:** added an MIT `LICENSE` file and `"license": "MIT"` in `package.json`.
- **Directory metadata and release assets:** added `authorUrl` and an action-led `description`. The `0.2.3` release tag matches `manifest.json`'s `version` exactly and ships standalone `main.js`, `manifest.json`, and `styles.css` assets alongside the manual-install ZIP.
- **Disclosures:** the README now explicitly documents the required GitHub account/token, GitHub-only network endpoints, absence of telemetry, and file access outside the vault (local Git/Git LFS executables, OS backup directories, and temporary helper files).
- **CI:** release-tag archive verification now runs for both `v*` and `x.y.z` tags.

### Validation status

- Local `pnpm typecheck`, 24 test files / 113 tests, `pnpm build`, and `python3 scripts/release_archive.py verify` passed; plugin runtime code is unchanged from v0.2.2.
- Basic macOS Obsidian 1.15.1 host checks were completed for v0.2.2; **native Windows Obsidian GUI validation has not been performed**.
