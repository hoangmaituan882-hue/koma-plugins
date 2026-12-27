# Koma Official Plugin Registry

Koma 伴侣插件商店的官方动态目录。新增、修改或发布插件只需更新本仓库的 [`registry.json`](./registry.json) 并推送到 `main` 分支，**无需重新编译 Koma 本体**。

## 同步地址

Koma 客户端按网络渠道自动拉取并支持 ETag 增量缓存：

- 国内加速（jsDelivr）：`https://cdn.jsdelivr.net/gh/hoangmaituan882-hue/koma-plugins@main/registry.json`
- 国际直连（GitHub Raw）：`https://raw.githubusercontent.com/hoangmaituan882-hue/koma-plugins/main/registry.json`

## 新增 / 更新官方插件

1. 在目标插件仓库发布 GitHub Release（ZIP 根目录直接放置可执行文件）并更新该仓库的 `plugin.json`。
2. 在本仓库 `registry.json` 的 `plugins` 数组追加或更新条目。
3. 运行本地校验：
   ```bash
   node scripts/validate-registry.mjs
   ```
4. 推送到 `main`，用户在 Koma 插件商店点击「检查更新」（或等待 30 分钟内自动静默同步）即可看到新插件。

## `registry.json` 条目字段（Schema v2）

| 字段 | 必填 | 说明 |
|---|---|---|
| `id` | 是 | 小写字母、数字、`-`、`_`（1–64 字符） |
| `name` | 是 | 默认显示名称 |
| `version` | 是 | 语义化版本号（如 `0.1.0`） |
| `repo` | 是 | GitHub 仓库标识 `owner/repo` |
| `exeName` | 是 | 默认可执行文件名（单个文件名） |
| `assetName` | 是 | GitHub Release 默认匹配的压缩包文件名 |
| `icon` | 否 | 内置语义图标键（如 `calendar` / `gauge` / `orbit` / `download` / `terminal` / `sparkles` 等） |
| `iconUrl` | 否 | 可选图标位图 URL（仅限 `cdn.jsdelivr.net` / `raw.githubusercontent.com` / `github.com` 的 PNG/WebP/JPG，上限 2 MB） |
| `previewImage` | 否 | 可选商店卡片预览图 URL（同上） |
| `accent` | 否 | 主题强调色（十六进制如 `#0a84ff`） |
| `minKomaVersion` | 否 | 最低兼容的 Koma 版本号 |
| `platforms` | 否 | 按 `windows-x86_64` / `darwin-aarch64` 等覆盖 `exeName`、`assetName`、`downloadUrl`、`sizeBytes`、`sha256`、`companionArgs` |
| `i18n` | 否 | 内嵌 `zh-CN` / `en-US` / `ja-JP` 的 `name` 与 `description`，免改 Koma 本体多语言文件 |

## 可选签名（`registry.json.sig`）

若同时发布与 Koma 更新公钥配对的 minisign 签名文件 `registry.json.sig`，Koma 客户端将强制校验签名；若不存在 `.sig` 文件，客户端仅信任本仓库 HTTPS 源并执行白名单域名与字段校验。
