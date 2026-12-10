# Byline — Ubuntu 24.04.2 LTS Production Rollout Guide (Caddy + Cloudflare)

本目录仅包含经过隔离加固的部署模板，**绝不触碰或修改宿主机现有业务、源站防火墙（`nftables` / `ufw`）与既有 Caddy 虚拟主机配置**。

> [!WARNING]
> **严禁跨架构直接拷贝 `node_modules`**：Apple Silicon Mac (`darwin-arm64`) 上构建出的 `.next/standalone/node_modules` 内含 macOS 原生动态库（`sharp` / `libvips` 与 `@libsql/client`），**绝对不可直接 `scp`/`rsync` 到 Ubuntu 24.04 `x86_64` 生产机运行**。请务必在 Ubuntu 24.04.2 LTS 目标机的隔离构建目录中执行清洁安装与 `npm run build:standalone`（无需安装 Chromium 或 Playwright）。

---

## 1. 隔离目录与低权限用户初始化（仅首次执行）
```bash
sudo useradd --system --no-create-home --shell /usr/sbin/nologin byline
sudo mkdir -p /opt/byline/src /opt/byline/releases /var/lib/byline/uploads
sudo chown -R byline:byline /opt/byline /var/lib/byline
sudo chmod 750 /var/lib/byline
```

## 2. 在 Ubuntu 24.04.2 LTS 目标机清洁构建 + 原子目录切换
仅上传源码（排除 `node_modules/`、`.next/`、`data/`、`test-results/`），在目标机清洁构建并原子切换软链 `/opt/byline/current`：
```bash
# 示例：将干净源码同步至 /opt/byline/src（不含 node_modules / .next / data）
RELEASE_ID="$(date +%Y%m%d-%H%M%S)"
RELEASE_DIR="/opt/byline/releases/${RELEASE_ID}"

cd /opt/byline/src
PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm ci
npm run build:standalone

mkdir -p "${RELEASE_DIR}"
cp -a .next/standalone/. "${RELEASE_DIR}/"
sudo chown -R byline:byline "${RELEASE_DIR}"

# 原子切换 current 软链（升级与回滚均秒级生效）
sudo ln -sfn "${RELEASE_DIR}" /opt/byline/current
```

## 3. 注册并启动独立 systemd 服务（512M 硬内存限额）
1. 将 `deploy/byline.service` 中的 `WorkingDirectory` 与 `ExecStart` 指向 `/opt/byline/current`（或直接部署至 `/opt/byline`），并将 `BYLINE_BASE_URL` 改为实际线上子域（如 `https://byline.yourdomain.com`）。
2. 推荐通过独立权限受控的 `/etc/byline/byline.env`（`chmod 600`）配置敏感密钥与可选限流参数，切勿写入源码仓库：
   - `BYLINE_AGENT_API_KEY`（公网强烈建议配置，开启 `/api/agent/*` 与 Agent 路径 `POST /api/stories` 的 `timingSafeEqual` Bearer 鉴权）
   - `BYLINE_MAX_UPLOADS_MB=2048`（`uploads/` 磁盘占用硬熔断上限，超限返回 HTTP `507 STORAGE_QUOTA_EXCEEDED`）
   - `BYLINE_DRAFT_TTL_DAYS=7`（过期 Agent 临时草稿自动清理天数）
   - `BYLINE_WRITE_RATE_LIMIT_PER_MIN`（可选统一写入 IP 限流阈值；默认上传 30/min、发布 20/min、草稿 30/min，自动兼容 Cloudflare `CF-Connecting-IP` 与 Caddy `X-Forwarded-For`）
   - `BYLINE_AI_API_KEY`（可选，如需开启内置流式主编 AI）
3. 注册并启动：
```bash
sudo cp deploy/byline.service /etc/systemd/system/byline.service
sudo systemctl daemon-reload
sudo systemctl enable --now byline
sudo systemctl status byline --no-pager
```
4. 仅在回环验证健康与 OG 封面：
```bash
curl -I http://127.0.0.1:3180/
```

## 4. 挂载独立 Caddy 子域反代（兼容 Cloudflare Full strict 与源站防火墙）
1. 将 `deploy/Caddyfile.byline.snippet` 替换实际域名后放入独立片段目录（不改动既有业务配置）。
2. 校验语法并无损重载：
```bash
sudo caddy validate --config /etc/caddy/Caddyfile
sudo systemctl reload caddy
```

## 5. 一键秒级回滚与数据备份
- **数据完全隔离**：SQLite WAL 数据库（`/var/lib/byline/byline.db`）与上传 WebP（`/var/lib/byline/uploads/`）完全位于 `/var/lib/byline`，升级与回滚代码零数据风险。
- **秒级回滚**：
```bash
sudo ln -sfn /opt/byline/releases/<PREVIOUS_RELEASE_ID> /opt/byline/current
sudo systemctl restart byline
```
