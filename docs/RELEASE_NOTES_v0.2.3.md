# GitHub Vault Sync v0.2.3 — 差异分批上传与上传后清理

> **2026-12-14 · v0.2.3。** 插件 ID 保持 `github-vault-sync-git-lfs`，沿用预览确认后上传的安全流程。本版优化大量文件时的暂存和上传效率，不改变笔记内容或默认冲突策略。**Windows 原生 Obsidian 图形界面尚未实测**（继续延期）。

## 中文

### 变化

- **以远端仓库为基线，只处理差异**：全库上传不再把纳入同步的全部文件重新 `git add`。插件只暂存相对远端新增、内容变化或删除的路径；远端已有且内容相同的文件跳过，不因修改时间变化或重复点击上传而创建空提交。已有本地提交仍按原流程推送。
- **分批提交与推送**：默认每批最多 **500 个差异文件或 256 MiB**，单个大文件可单独成批。可快进推送时逐批上传，避免数万文件集中在一个提交和一次推送中；中途失败时已成功的批次保留在远端，重试只处理剩余差异。若本地与远端已经分叉，则只在本地分批提交，继续沿用原有合并、冲突审阅和人工选择流程。
- **成功后清理暂存与临时辅助文件**：上传完成后仅执行混合重置清空 Git 暂存区，不删除或改写任何笔记。冲突待处理时不会清理合并状态。`GIT_ASKPASS` 和 `GIT_LFS_PROGRESS` 临时目录继续在使用后通过 `finally` 删除。
- **安全边界不变**：仍需预览并明确确认才上传；敏感文件排除、预览后变化拒绝、远端变化拒绝旧授权、冲突备份和加密配置处理均保持不变。

### 升级说明

1. 备份 Vault 和 `.obsidian/plugins/github-vault-sync-git-lfs/data.json`。
2. 用 `github-vault-sync-0.2.3.zip` 中同名文件替换现有 `github-vault-sync-git-lfs/` 目录里的 `main.js`、`manifest.json` 和 `styles.css`，保留 `data.json`。
3. 在 Obsidian 中重载插件或重启，确认版本为 v0.2.3，再按原流程预览并确认同步。

### 验证状态

- 本机 `pnpm typecheck`、24 个测试文件／115 项测试、`pnpm build` 以及 `python3 scripts/release_archive.py verify` 通过。
- 新增回归覆盖：远端相同内容跳过、按文件数与体量分批、逐批提交推送、重复上传不产生空提交、成功后只清索引不删笔记，以及冲突状态保留。
- macOS Obsidian 1.15.1 基础宿主检查已在 v0.2.2 完成；**Windows 原生 Obsidian GUI 尚未实测**。

## English

### Changes

- **Remote-baseline incremental upload:** full-vault uploads now stage only paths added, modified, or deleted relative to the remote branch. Identical remote content is skipped, and repeated uploads do not create empty commits. Existing local commits are still pushed normally.
- **Batched commits and pushes:** batches contain at most **500 changed files or 256 MiB** by default; an oversized file gets its own batch. Fast-forward uploads push each batch, so a retry resumes from the remaining changes after a failure. Diverged branches keep the existing local merge and file-level conflict review instead of forcing partial pushes.
- **Cleanup after success:** a mixed reset clears only the Git index after a successful upload. Notes are never deleted or rewritten by cleanup, and a pending conflict merge is left intact. Askpass and LFS progress temporary directories continue to be removed in `finally` blocks.
- **Unchanged safety model:** explicit preview confirmation, sensitive-file exclusion, stale-approval rejection, conflict backups, and encrypted settings behavior remain unchanged.

### Upgrade notes

1. Back up the vault and `.obsidian/plugins/github-vault-sync-git-lfs/data.json`.
2. Replace `main.js`, `manifest.json`, and `styles.css` in the existing `github-vault-sync-git-lfs/` folder with the files from `github-vault-sync-0.2.3.zip`, preserving `data.json`.
3. Reload the plugin or restart Obsidian, confirm v0.2.3, then preview and approve sync as usual.

### Validation status

- Local `pnpm typecheck`, 24 test files / 115 tests, `pnpm build`, and `python3 scripts/release_archive.py verify` passed.
- Regression coverage includes identical-content skipping, file-count/byte batching, per-batch commits and pushes, no empty repeat commits, index-only cleanup, and conflict-state preservation.
- Basic macOS Obsidian 1.15.1 host checks were completed for v0.2.2; **native Windows Obsidian GUI validation has not been performed**.
