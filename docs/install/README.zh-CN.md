# GitHub Vault Sync v0.2.3 — 安装与升级说明

[English](README.md)

此 ZIP 包含完整的 Obsidian 桌面插件及本说明。**安装或升级前先备份笔记库。**包内不包含你的配置、凭据或笔记。

## 环境要求

- Obsidian **桌面版 1.13.0 或以上**；Windows／macOS 使用同一 ZIP，不支持移动版。代码支持 Linux 桌面端，但本版尚未做 Linux 原生宿主验收。
- 另行安装系统 **Git**；同步符合 LFS 规则的附件前，还需安装 **Git LFS**。它们不捆绑在 ZIP 内；运行插件不需要 Node.js、npm 或 pnpm。
- 笔记库应绑定你自己另外创建的**私有 GitHub 仓库**，不要绑定插件的公开源码仓库。

## 重要变化：v0.2.2 起插件 ID 更名

此前版本使用的插件 ID `github-vault-sync` 与社区插件市场的 **Gitless Vault Sync**（`triptu/markdown-github-sync`）撞 ID。Obsidian 检查社区插件更新时，可能把手动安装的本插件当成该社区插件覆盖或删除。

自 **v0.2.2** 起，本插件 ID 与安装目录统一改为 **`github-vault-sync-git-lfs`**。Obsidian 要求 `.obsidian/plugins/` 下的目录名与 `manifest.json` 中的 `id` 一致。

## 首次安装

1. 保存当前笔记，备份 Vault，并正常退出 Obsidian。
2. 将 ZIP 解压到 `<Vault>/.obsidian/plugins/`。ZIP 本身已有一层 `github-vault-sync-git-lfs/`，最终结构应为：

   ```text
   <Vault>/.obsidian/plugins/github-vault-sync-git-lfs/manifest.json
   <Vault>/.obsidian/plugins/github-vault-sync-git-lfs/main.js
   <Vault>/.obsidian/plugins/github-vault-sync-git-lfs/styles.css
   ```

   不要多出 `github-vault-sync-git-lfs/github-vault-sync-git-lfs/` 嵌套。两份 README 只是附带说明，不是插件运行依赖。
3. 打开 Obsidian，在「设置 → 第三方插件」启用 **GitHub Vault Sync**，进入插件设置确认版本为 **v0.2.3**。
4. 使用仅对目标私有笔记仓库授权的凭据连接，检查首次绑定预览。PAT 和恢复密钥不要贴进聊天或公开源码仓库。

Windows 常见目标路径为 `%USERPROFILE%\Documents\YourVault\.obsidian\plugins\github-vault-sync-git-lfs\`，应以你的真实 Vault 路径为准。

## 从 v0.2.1 或更早版本升级

1. 保存笔记并正常退出 Obsidian；不要使用会丢弃编辑内容的重载入口。
2. 把旧插件安装文件和本机 **`data.json` 一起备份到 Vault 之外**，并限制为当前系统用户可访问。先查看 `<Vault>/.obsidian/plugins/github-vault-sync/manifest.json`：只有 `name` 为 **GitHub Vault Sync** 时才是本插件旧目录，不要改动 **Gitless Vault Sync** 的配置。
3. 将此 ZIP 解压到 `<Vault>/.obsidian/plugins/`，生成**新的** `github-vault-sync-git-lfs/` 目录。**不要把新文件直接覆盖进旧的 `github-vault-sync/` 目录**，也不要删除或替换任何已有 `data.json`。
4. 重开 Obsidian，启用 **GitHub Vault Sync**（`github-vault-sync-git-lfs`）。若新目录尚无 `data.json`，插件会以只读方式检查 `.obsidian/plugins/github-vault-sync/data.json`：**仅当该 JSON 明确符合本插件配置结构**（包含本插件特有的 `schemaVersion` 及 `lfsPatterns`／`excludePatterns` 等字段组合）时，才将其作为初始设置加载并保存到 `github-vault-sync-git-lfs/data.json`。Gitless Vault Sync 的配置不会被导入，旧目录及其中的文件绝不会被修改或删除。
5. 在「设置 → 第三方插件」确认运行版本为 v0.2.3，并核对仓库绑定与设置。若旧的 `github-vault-sync` 条目是本插件早期版本，确认配置迁移成功后再停用并移除旧条目；如果你在使用 Gitless Vault Sync，请勿停用它。
6. 升级产生的安装文件或密文变化**不等于自动上传授权**。加密配置包兼容仍使用旧插件 ID 的设备：从旧设备恢复本插件配置时，会写入 `github-vault-sync-git-lfs/data.json`。请先预览本地和远端差异，尤其注意密文包两端都有变化的情况；不要让多个同步插件同时处理同一份 Vault。

## 安全同步与恢复

- 「预览并同步」必须明确确认。自动检查只发现差异、提醒用户，不会自动上传整库；冲突优先方仅用于两端都改动的同路径 Markdown，附件和插件／配置文件须单独审阅。
- 上传时，如果 Git LFS 能报告进度（通过 `GIT_LFS_PROGRESS` 与 `GIT_LFS_FORCE_PROGRESS`），进度区会显示 LFS 对象计数与传输速率；没有可靠计数时保持不确定进度，不假报百分比。
- 若预览提示 Windows 不兼容文件名，可选择「修复并重新预览」，由 Obsidian 重命名 API 修改文件名并更新笔记链接。修复需要用户确认，会拒绝重名目标、保存回滚日志，且不会自行上传或合并。
- 媒体优化只提供命令建议，不阻塞同步，也不会自行转换文件。如选择执行，请先安装说明中的 Pillow／AVIF、Ghostscript 和 FFmpeg 依赖，保留冷备份，检查生成文件并自行更新笔记引用。
- `.obsidian/plugins/github-vault-sync-git-lfs/data.json` 与 `.obsidian/plugins/github-vault-sync/data.json` 始终被排除在明文提交之外。
- 第二设备先绑定同一私有仓库并取得远端密文包，再在本机导入恢复密钥、检查恢复操作，不要生成空配置包覆盖远端。
- 恢复密钥应独立、安全地保存在 **Vault 和 GitHub 之外**。恢复前先备份被覆盖文件，默认保留本设备登录。下载的可执行插件代码须人工审阅，批准恢复后重启 Obsidian。
- 若升级后无法加载，先正常退出 Obsidian，再从已保存的备份恢复安装文件。配置只从你自己的可靠备份恢复，不能为匹配版本号而丢弃较新的用户修改。

## 验证范围与限制

v0.2.3 已在 macOS 通过本机 TypeScript 检查、24 个测试文件／115 项测试、生产构建以及发布 ZIP 成员与 CRC 一致性校验；上传仅处理相对远端有差异的路径，按文件数和体量分批，成功后只清空 Git 暂存区。此前 macOS Obsidian 1.15.1 基础宿主实测覆盖 v0.2.2（插件启用／重载、配置保存、Git/LFS 识别、只读远端检查、同步中心与文件名修复确认弹窗）。**Windows 原生 Obsidian 图形界面尚未实测（继续延期）。**Windows CI 只检查构建与测试，不等于 Windows 原生 Obsidian GUI 验收。企业／认证代理以及完整双端附件、恢复场景仍依赖实际环境，不声称已经全部验证。

动效和工程记录仅提供**在线版本**，有意不放进安装 ZIP：

- [当前版本动效与完整指南（需联网）](https://github.com/luoboruodai/github-vault-sync/blob/v0.2.3/README.zh-CN.md)
- [v0.2.3 发布说明（需联网）](https://github.com/luoboruodai/github-vault-sync/blob/v0.2.3/docs/RELEASE_NOTES_v0.2.3.md)
- [v0.2.3 Release（需联网）](https://github.com/luoboruodai/github-vault-sync/releases/tag/v0.2.3)

应下载该 Release 的 `github-vault-sync-0.2.3.zip`。GitHub 自动生成的 **Source code** 源码归档不含已构建的运行文件，不能当插件安装包使用。
