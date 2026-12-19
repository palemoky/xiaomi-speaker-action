# Xiaomi Speaker GitHub Action

[![GitHub Action](https://img.shields.io/badge/GitHub-Action-blue?logo=github-actions)](https://github.com/palemoky/xiaomi-speaker-action)
[![TypeScript](https://img.shields.io/github/package-json/dependency-version/palemoky/xiaomi-speaker-action/dev/typescript?label=TypeScript&logo=typescript&color=blue)](https://www.typescriptlang.org/)
[![Bun](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fpalemoky%2Fxiaomi-speaker-action%2Fmain%2Fpackage.json&query=%24.engines.bun&label=Bun&logo=bun&color=orange)](https://bun.sh/)

Send voice notifications via Xiaomi Speaker from your GitHub Actions workflows. Perfect for CI/CD alerts, deployment notifications, and build status updates.

## ✨ Features

- 🎯 **Smart Message Routing** - Different messages for success/failure scenarios
- 🔄 **Auto Retry** - Exponential backoff retry mechanism (configurable)
- 🔐 **Secure** - API secret authentication, with optional Cloudflare Access headers
- 📦 **Lightweight** - Zero runtime dependencies
- 🎨 **Flexible** - Customizable metadata and payload
- ⚡ **Fast** - Built with TypeScript + Bun

## 🚀 Quick Start

```yaml
name: Build and Notify

on: [push]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6

      - name: Build
        run: npm run build

      - name: Notify via Xiaomi Speaker
        if: always()
        uses: palemoky/xiaomi-speaker-action@v1
        with:
          webhook_url: ${{ vars.SPEAKER_WEBHOOK_URL }}
          api_secret: ${{ secrets.SPEAKER_API_SECRET }}
          message: 'Default message.'
          success_message: 'Build succeeded for ${{ github.repository }}'
          failure_message: 'Build failed for ${{ github.repository }}'
          max_retries: 2
          timeout: 10000
```

## 📋 Inputs

| Input              | Required | Default             | Description                                                                                                                                                                                        |
| ------------------ | -------- | ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `webhook_url`      | ✓        | -                   | Public URL of your xiaomi-speaker service, e.g. a Tailscale Funnel address like `https://speaker.example.ts.net`. **Do NOT include** the `/webhook/custom` path - the action adds it automatically |
| `api_secret`       | ✓        | -                   | API secret for authentication                                                                                                                                                                      |
| `cf_client_id`     | ✕        | -                   | Cloudflare Access Client ID (only if the service is behind Cloudflare Access)                                                                                                                      |
| `cf_client_secret` | ✕        | -                   | Cloudflare Access Client Secret (only if the service is behind Cloudflare Access)                                                                                                                  |
| `message`          | ✕        | -                   | Default message (fallback)                                                                                                                                                                         |
| `success_message`  | ✕        | -                   | Message for successful jobs                                                                                                                                                                        |
| `failure_message`  | ✕        | -                   | Message for failed/cancelled jobs                                                                                                                                                                  |
| `job_status`       | ✕        | `${{ job.status }}` | Job status (auto-detected)                                                                                                                                                                         |
| `timeout`          | ✕        | `10000`             | Request timeout (ms)                                                                                                                                                                               |
| `max_retries`      | ✕        | `2`                 | Maximum retry attempts                                                                                                                                                                             |
| `include_owner`    | ✕        | `false`             | Include repo owner in metadata                                                                                                                                                                     |

## 📤 Outputs

| Output         | Description                            |
| -------------- | -------------------------------------- |
| `status`       | Request status (`success` or `failed`) |
| `response`     | API response body (JSON string)        |
| `message_sent` | The actual message that was sent       |

## 🔧 Setup

### 1. Deploy Xiaomi Speaker Service

First, deploy the [xiaomi-speaker](https://github.com/palemoky/xiaomi-speaker) service:

```bash
docker run -d \
  -e MI_USER=your_xiaomi_account \
  -e MI_PASS=your_password \
  -e MI_DID=your_device_id \
  -e API_SECRET=your_secret \
  -p 2010:2010 \
  palemoky/xiaomi-speaker:latest
```

### 2. Make the Service Reachable from GitHub

GitHub-hosted runners need a public HTTPS address for the service. The simplest option is [Tailscale Funnel](https://tailscale.com/kb/1223/funnel), which needs no domain or DNS setup. On the machine running the service:

```bash
sudo tailscale funnel --bg 2010
tailscale funnel status   # shows https://<machine>.<tailnet>.ts.net
```

Funnel exposes the service to the whole internet, so make sure `API_SECRET` is set on the service.

If you have your own domain, [Cloudflare Tunnel](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/) with Cloudflare Access is the more locked-down alternative: unauthorised requests are rejected before they reach your network. Pass the Access service token through `cf_client_id` and `cf_client_secret`.

Both setups are described in the [xiaomi-speaker README](https://github.com/palemoky/xiaomi-speaker#readme).

### 3. Configure GitHub Variables and Secrets

#### Variables (Settings → Secrets and variables → Actions → Variables tab)

**Required:**

- `SPEAKER_WEBHOOK_URL`: Public URL of the service (e.g., `https://speaker.example.ts.net`)

#### Secrets (Settings → Secrets and variables → Actions → Secrets tab)

**Required:**

- `SPEAKER_API_SECRET`: Your API secret (prevents unauthorized access)

**Optional (only if the service is behind Cloudflare Access):**

- `CF_ACCESS_CLIENT_ID`: Cloudflare Access Client ID
- `CF_ACCESS_CLIENT_SECRET`: Cloudflare Access Client Secret

## 🔗 Related Projects

- [xiaomi-speaker](https://github.com/palemoky/xiaomi-speaker) - The backend service for this action

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
