# GitHub Vault Sync (Git LFS)

[English](README.md) · [简体中文](README.zh-CN.md)

[![桌面端 CI](https://github.com/luoboruodai/github-vault-sync/actions/workflows/ci.yml/badge.svg)](https://github.com/luoboruodai/github-vault-sync/actions/workflows/ci.yml) · [最新发布：0.2.3](https://github.com/luoboruodai/github-vault-sync/releases/tag/0.2.3) · [许可证：MIT](LICENSE)

> **先预览，再决定如何同步；笔记始终放在你自己的私有仓库。**
>
> 用 GitHub 和 Git LFS 跨设备同步 Obsidian 桌面端 Vault 的插件，支持冲突审阅及可选的加密配置备份。这个**公开源码仓库**不是笔记或凭据的存放地。

[**下载 v0.2.3 安装 ZIP**](https://github.com/luoboruodai/github-vault-sync/releases/download/0.2.3/github-vault-sync-0.2.3.zip) · [安装／升级指南](docs/install/README.zh-CN.md) · [发布说明](docs/RELEASE_NOTES_v0.2.3.md) · [开发接手指南](PROJECT_CONTEXT.md#简体中文)

**运行条件：**Obsidian 桌面端 1.13.0+、Git；同步符合 LFS 规则的附件还需 Git LFS。支持 Windows 和 macOS，也支持 Linux 桌面端；不支持移动端。正式 ZIP 需要手动安装；GitHub 自动生成的 “Source code” 压缩包**不是**可安装插件。

![先预览、再处理冲突、最后确认同步的示意流程；公开插件仓库与私有笔记仓库分离](docs/images/preview-first-workflow.svg)

*概念流程图，不是真实 Vault 截图，也不代表自动上传。*

### 为什么使用它？

- **上传前审阅：**先只读预览笔记、附件、配置及其他文件，再选方向或逐项处理冲突，明确确认后才执行。
- **始终由你决定：**定时检查只提醒，绝不静默上传；预览后任一端发生变化会使旧授权失效。
- **保护敏感配置：**禁止明文凭据提交；启用后可将特殊配置加密备份到**私有**笔记仓库，恢复密钥需另行保管。
- **预先规划媒体体积：**v0.2.1 提供受保护的手动转换命令建议；不会自动转换文件或修改笔记链接。
- **显式修复不安全文件名：**预览遇到 Windows 不兼容文件名时，v0.2.1 及以上版本会先弹出确认；只有用户批准后才通过 Obsidian 重命名 API 修改文件并更新链接，同时检查重名并保存可回滚日志，再重新预览。
- **独立插件 ID（v0.2.2）：**插件 ID 更名为 `github-vault-sync-git-lfs`，解决与社区插件 Gitless Vault Sync（`github-vault-sync`）撞 ID 导致 Obsidian 更新时覆盖手动安装的问题。

**当前发布：0.2.3（2026-12-11）。** 详见 [0.2.3 发布说明](docs/RELEASE_NOTES_v0.2.3.md)与[验证范围与限制](docs/VALIDATION_v0.2.1.md)；Windows 原生 Obsidian GUI 验收仍未完成。下文界面演示使用示意数据，并非真实笔记库录屏。

## 安装 0.2.3

v0.2.2 解决了与社区插件 `github-vault-sync` 的 ID 冲突（更名为 `github-vault-sync-git-lfs`），支持安全的旧配置自动迁移，并增加 Git LFS 上传速率显示；0.2.3 补齐了社区目录上架所需的元数据、MIT 许可证和独立运行附件。详见[更新说明](docs/RELEASE_NOTES_v0.2.3.md)与[独立安装／升级指南](docs/install/README.zh-CN.md)。

1. 先备份 Obsidian Vault。安装 Git；如需同步图片、PDF 等符合附件规则的文件，另需安装 Git LFS。
2. 打开本项目 GitHub 的 **Releases**，下载 `github-vault-sync-0.2.3.zip`（Release 同时提供独立的 `main.js`、`manifest.json`、`styles.css` 供 Obsidian 内置安装器使用；ZIP 也保存在 [`releases/github-vault-sync-0.2.3.zip`](releases/github-vault-sync-0.2.3.zip)）。GitHub 自动生成的“Source code (zip/tar.gz)”**不是可安装插件包**，因为项目根目录不收录构建后的 `main.js`。
3. 保存笔记并正常退出 Obsidian，然后将 ZIP 解压到 `<Vault>/.obsidian/plugins/`，确认结果为：

   ```text
   <Vault>/.obsidian/plugins/github-vault-sync-git-lfs/manifest.json
   <Vault>/.obsidian/plugins/github-vault-sync-git-lfs/main.js
   <Vault>/.obsidian/plugins/github-vault-sync-git-lfs/styles.css
   ```

   Windows 典型路径为 `C:\Users\<用户名>\Documents\笔记库\.obsidian\plugins\github-vault-sync-git-lfs\`；macOS 使用 `<Vault>/.obsidian/plugins/github-vault-sync-git-lfs/`。**从 v0.2.1 或更早版本升级：**请解压到新的 `github-vault-sync-git-lfs/` 目录，不要直接覆盖旧的 `github-vault-sync/` 目录。新目录首次启动且尚无 `data.json` 时，插件会只读检查 `.obsidian/plugins/github-vault-sync/data.json`，**仅当其明确属于本插件配置 schema 时**才导入为新目录的初始配置；旧目录及其文件绝不会被修改或删除。

   不要多套一层 `github-vault-sync-git-lfs/github-vault-sync-git-lfs/`。ZIP 已含全部插件文件和双语安装说明；手动安装不用再单独下载 Release 资产，也无需 Node.js、pnpm。Git 及按附件规则需要的 Git LFS 仍是**系统层依赖**。安装包不含 Token、恢复密钥或个人笔记。
4. 重新打开 Obsidian，在「设置 → 第三方插件」启用 **GitHub Vault Sync**（`github-vault-sync-git-lfs`）。适用于 **Windows 和 macOS 的 Obsidian 桌面版 1.13.0+**（也支持 Linux 桌面版）；不支持移动端。Windows、macOS 使用同一个 ZIP。

如果你当前已经安装标为 `0.4.0` 的本地原型，公开 `0.1.0` 才是**首次公开发行**；`0.2.3` 延续这一公开版本系列，不等同于内部 `0.4.0` 的版本降级或升级。手动替换前请备份 Vault 及本机 `data.json`。

## 连接自己的私有笔记仓库

1. 在插件设置里通过仅授权目标**私有笔记仓库**读写的 PAT 连接 GitHub。不要将 PAT 贴到公开仓库或聊天中。如有自行注册并启用 Device Flow 的 GitHub OAuth App，也可填写 Client ID 进行浏览器授权。
2. 在插件内新建或绑定**另一个私有仓库**，确认 `main` 分支与首次绑定预览。本公开插件仓库**不是**笔记数据仓库。
3. 保留一份独立的本地 Vault 备份，避免让其他仍在工作的同步插件同时改动同一批文件。

## 安全同步：先预览再确认

点击设置页或同步中心的 **「预览并同步」**。上传前插件会获取远端提交并只读比较，依次列出：① Markdown 笔记；② 所属笔记文件夹的附件；③ Obsidian 插件、设置与加密包；④ 其他文件。两台设备均修改过同一篇笔记时，可以并排阅读本地和仓库内容。

**每次都需选择冲突优先方：**本设备优先、仓库优先或逐篇决定。该选择**只针对同一路径且两边都修改过的 Markdown 笔记**；两端各自独立的改动正常合并。插件配置、加密包和二进制附件冲突仍需逐个选择。未选中的 Markdown 版本留在本地 `.github-vault-sync-conflicts/`，此目录不会上传。文件时间只供参考，不能仅凭时钟证明文本最新。如果预览后本地文件或远端提交发生变化，插件会拒绝过期的确认并要求重看预览。插件不强制推送。

进度条在 Git／Git LFS 能报告文件／对象数量时显示阶段百分比与传输速率（通过 `GIT_LFS_PROGRESS` 与 `GIT_LFS_FORCE_PROGRESS` 获取）；没有可靠上传计数时显示不确定进度，不假报进度。**及时检查**在本地改动后按设定延迟（默认 90 秒）检查，并每 5 分钟检查远端，**绝不绕过预览自动上传**。

## 上传前媒体优化（v0.2.1）

v0.2.1 在整库同步预览中列出超过阈值的已纳入 PNG/JPG/JPEG、PDF、MP4 和 GIF 文件。媒体建议**不会阻塞同步**，插件也不会执行转换。「媒体优化」设置页可调整阈值（默认 2 MB）、仅作用于建议的 glob 排除规则、图像 PSNR 质量下限（默认 35 dB），以及是否显示预估节省。

每个文件都提供「复制转换命令」，「一键复制全部转换命令」还会复制全部分页中的命令。批量复制成功后，当前按钮和后续加载的条目会同步显示复制状态；滚动到底部会自动追加 30 项并更新数量。请在 Vault 根目录的终端执行；Windows 使用 Git Bash。图像依赖 Pillow 和 `pillow-avif-plugin`，PDF 依赖 Ghostscript，MP4 需要含 `libsvtav1` 的 FFmpeg，GIF 需要含 `libwebp` 的 FFmpeg。PNG 从 AVIF q70、JPG 从 q60 开始，随后逐档尝试至 q100，直到达到设定的 PSNR 下限；仍不达标则不留下转换文件。已有目标不会被覆盖，输出重名时会追加短哈希。

PDF 使用 Ghostscript `/ebook`，MP4 使用 AV1，GIF 生成动态 WebP。预估节省来自真实样本的投影系数，不保证单个文件的实际结果。有损替换不可逆：请保留冷备份，检查生成文件，自行更新笔记引用，再重新打开同步预览。AVIF 已加入默认 Git LFS 规则，并会在 0.2.1 之前的配置迁移时补充一次。

高级设置中另有「远程重建准备」清单。它只显示当前私有仓库及必须完成的冷备份、历史优化和第二设备暂停检查，不执行删除或重建。

「账户与仓库」页还提供**远程删库同名重建**。它先读取远端状态，并在 Vault 之外创建和验证 Git bundle。只有用户确认冷备份与要保留的当前历史、第二设备暂停、原 Git 与 LFS 历史永久丢失，并精确输入 `owner/repo` 后，危险按钮才会启用。随后才删除仓库、核验 404、按原 issues／wiki 设置私有重建、强制推送当前本地历史并核对远端 SHA。删除后的任何阶段失败都不会自动重试删除；应查看失败阶段并从 bundle 或当前仓库恢复。另一台设备必须先备份旧克隆，再重新克隆并执行 `git lfs pull`，核对插件绑定与恢复密钥后才能恢复双端同步。

## 加密配置与恢复密钥

插件 `data.json`（包括 `.obsidian/plugins/github-vault-sync-git-lfs/data.json` 与旧路径 `.obsidian/plugins/github-vault-sync/data.json`）、凭据类点文件及明确排除的特殊插件目录**不会以明文提交**。启用客户端 AES-256-GCM 加密后，它们的备份可作为 `.github-vault-sync-encrypted/vault.gvs` 密文同步，并兼容仍使用旧插件 ID 的设备。加密密钥只保存在本机。点击 **「查看并复制恢复密钥」** 才在弹窗显示并支持复制；关闭弹窗就隐藏。务必在 Vault 和 GitHub **之外**保存一份独立、安全的副本。拥有加密仓库和密钥的人可以解密插件凭据；遗失密钥则无法恢复云端密文。

另一台桌面设备应先安装插件、绑定同一私有笔记仓库，在本机导入恢复密钥、获取加密包，再选择「恢复加密配置」。新恢复密钥和恢复备份默认保存在 macOS 当前用户的 `Library/Application Support/github-vault-sync-backups/`，或 Windows 当前用户的 `%APPDATA%\github-vault-sync-backups\`（Linux 则是 XDG 用户数据目录）。请用操作系统账户权限保护本机 Vault 与 `data.json`；Windows ACL 不能等同于 Unix 的 `chmod`。恢复前会备份被覆盖的本地文件，默认保留本设备当前的 GitHub 登录。恢复后重启 Obsidian。远端加密包或可执行插件代码有更新时，不会被自动应用，须手动审核。

## 跨平台验证

macOS／Windows CI 会运行 TypeScript 检查、临时本地 Git/Git LFS 集成测试和生产构建。**Release 标签 CI 还会核对 ZIP 与构建产物；`main`／PR 开发构建不要求提供未发布版本的 ZIP。**CI 不是 Windows 的 Obsidian 图形界面实机测试，也无法保证适配所有第三方主题或 Git 安装方式。0.2.2/0.2.3 已在 macOS 通过本机 TypeScript 检查、24 个测试文件／113 项测试、生产构建与 ZIP 校验，并在 macOS Obsidian 1.15.1 完成基础宿主检查；Windows 原生 Obsidian GUI 验收继续延期。详见 [0.2.3 发布说明](docs/RELEASE_NOTES_v0.2.3.md)与[验证范围](docs/VALIDATION_v0.2.1.md)；遇到平台问题请提供系统、Obsidian 版本及不含密钥的诊断信息。CI 不接触真实笔记库或 GitHub Token。

## UI Motion 界面动效导览（v0.1.3）

以下是基于 v0.1.3 插件样式和代表性设置／预览结构、以示例数据制作的**界面动效演示**。它们展示状态变化、先预览再处理冲突，以及加密配置的边界；不是 Obsidian 实际运行录屏，也不会执行同步。已确认的视频均为 1280×720、30fps 的 H.264 MP4。GitHub 页面请使用下方 MP4 链接；支持 HTML 视频的阅读器也可以使用内嵌播放器。

[![使用示意数据制作的 v0.1.3 同步预览弹窗，而非真实笔记库截图](docs/images/preview-demo-v0.1.3.png)](docs/media/safe-sync-a-preview.mp4)

*截取自已确认的 v0.1.3 动效演示；点击图片观看 MP4，仅使用示意数据。*

### 状态流转：本地变化 → 读取远端 → 预览 → 完成

[观看状态流转 MP4](docs/media/overview-b-status-flow.mp4) · 4.8 秒

<video controls preload="metadata" width="720" style="max-width:100%;height:auto">
  <source src="docs/media/overview-b-status-flow.mp4" type="video/mp4">
  此阅读器不支持视频播放，请使用上方链接。
</video>

### 预览 → 选择 → 确认

[观看预览流程 MP4](docs/media/safe-sync-a-preview.mp4) · 7.2 秒

<video controls preload="metadata" width="720" style="max-width:100%;height:auto">
  <source src="docs/media/safe-sync-a-preview.mp4" type="video/mp4">
  此阅读器不支持视频播放，请使用上方链接。
</video>

### 加密配置边界

[观看加密边界 MP4](docs/media/recovery-c-encrypted-boundary.mp4) · 4.8 秒

<video controls preload="metadata" width="720" style="max-width:100%;height:auto">
  <source src="docs/media/recovery-c-encrypted-boundary.mp4" type="video/mp4">
  此阅读器不支持视频播放，请使用上方链接。
</video>

## 转发项目

可使用[中英双语可转发简介](docs/SHARE.md#简体中文)及 0.2.3 安装链接介绍项目。界面素材仅含示意数据；转发时不要附上自己的真实笔记库或凭据。

## 参与开发与反馈

先读[双语公开接手指南](PROJECT_CONTEXT.md#简体中文)和[公开开发历程](docs/PROJECT_HISTORY.md)，再运行下方类型检查、测试与构建。如需提交问题或改进建议，可通过 [Issues](https://github.com/luoboruodai/github-vault-sync/issues) 提供系统／Obsidian 版本、复现步骤及**已脱敏**的诊断信息。不要上传真实 Vault、凭据、恢复密钥或私有仓库内容。Windows 原生 Obsidian GUI 验收仍是后续值得补充的验证范围。

## 从源码构建

```bash
pnpm install --frozen-lockfile
pnpm typecheck
pnpm test
pnpm build
```

构建产物为项目根目录的 `main.js`；发布者可运行 `python scripts/release_archive.py build` 生成并校验白名单 ZIP（包内顶层目录由 `manifest.json` 的 `id` 生成，即 `github-vault-sync-git-lfs/`）。包内采用 `docs/install/` 下的独立中英说明，不直接复制仓库 README；在线动效与文档链接固定到本版标签。安装到 Vault 的只需 `manifest.json`、`main.js`、`styles.css`。现成安装包请使用 [Release ZIP](releases/github-vault-sync-0.2.3.zip)。开发时先读[中英双语公开接手指南](PROJECT_CONTEXT.md#简体中文)，再按需读[公开脱敏开发历程](docs/PROJECT_HISTORY.md)中的决策和验证记录。本机 PROJECT、原始聊天和真实用户数据不公开。

## 安全提示

私有仓库不等于密钥或离线备份；上传前请复核差异，留意 Git LFS 限制，并将恢复密钥保存在两个仓库之外。敏感文件扫描采用启发式规则，不能形式化保证任意笔记和第三方插件代码不含凭据。本公开项目仓库不会接收你的笔记库。

## 隐私、网络与文件访问披露

- **账号要求：**同步需要 GitHub 账号，以及对你所绑定私有仓库有权限的个人访问令牌（PAT，或自备 GitHub OAuth App 使用设备授权流程）。凭据仅保存在本机 Vault 的 `.obsidian/plugins/github-vault-sync-git-lfs/data.json`，不会明文提交。
- **网络使用：**插件仅连接 GitHub——通过 `api.github.com` 完成认证与仓库信息查询，通过 HTTPS 连接你配置的 GitHub 远端执行 Git 与 Git LFS 拉取／推送。插件不含任何统计、遥测、广告或第三方追踪。
- **Vault 之外的文件访问：**插件会调用本机已安装的 `git` 与 `git-lfs`；在系统用户数据目录（macOS 为 `~/Library/Application Support/github-vault-sync-backups/`，Windows 为 `%APPDATA%\github-vault-sync-backups\`，Linux 为 `$XDG_DATA_HOME/github-vault-sync-backups`）保存重命名回滚日志、恢复前备份、可选的恢复密钥文件及远端重建前的 Git bundle；执行 Git 操作期间在系统临时目录写入临时的 `GIT_ASKPASS`／`GIT_LFS_PROGRESS` 辅助文件，命令结束后即清理。
- **费用：**本插件基于 [MIT 许可证](LICENSE) 免费开源；GitHub 账号及 Git LFS 存储／流量遵循 GitHub 自身的免费额度与付费方案。
