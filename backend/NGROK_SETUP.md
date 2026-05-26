# 🚇 Ngrok Webhook Tunnel Setup — Krishi Sakha AI

This guide explains how to expose your local NestJS backend (port `3001`) via a
public HTTPS URL so that **WhatsApp Cloud API**, chat, and voice webhooks can
reach your machine during development.

---

## ⚡ Quick Start (5 minutes)

### Step 1 — Install & Authenticate Ngrok (one-time)

```bash
# Option A — Install globally (recommended)
npm install -g ngrok

# One-time auth (free account at https://dashboard.ngrok.com)
ngrok config add-authtoken <YOUR_NGROK_TOKEN>

# Option B — No install needed, use npx on every run
npx ngrok http 3001
```

> **Get your free auth token**: Sign up at <https://dashboard.ngrok.com> →
> "Your Authtoken" in the left sidebar.

---

### Step 2 — Start the Backend

```bash
# In terminal 1 (from backend/)
npm run start:dev
```

---

### Step 3 — Start the Tunnel

```bash
# In terminal 2 (from backend/)

# Basic (prints URL manually):
npm run tunnel

# Smart (auto-detects URL and updates .env PUBLIC_URL):
npm run tunnel:smart
```

You'll see output like:

```
─────────────────────────────────────────────────────────────
🌍  PUBLIC WEBHOOK URLs
─────────────────────────────────────────────────────────────
📌  Base URL       : https://abc123.ngrok-free.app
📱  WhatsApp WH    : https://abc123.ngrok-free.app/api/whatsapp/webhook
💬  Chat WH        : https://abc123.ngrok-free.app/api/chat/webhook
🎙️  Voice WH       : https://abc123.ngrok-free.app/api/voice/process
🩺  Health Check   : https://abc123.ngrok-free.app/health
─────────────────────────────────────────────────────────────
```

---

## 📱 WhatsApp Cloud API Setup (Meta Developer Portal)

1. Go to <https://developers.facebook.com> → Your App → **WhatsApp → Configuration**
2. Under **Webhook**, click **Edit**:
   - **Callback URL**: `https://abc123.ngrok-free.app/api/whatsapp/webhook`
   - **Verify Token**: `custom_verify_token`
3. Click **Verify and Save**

The backend will automatically respond to Meta's `GET` verification request.

---

## 🔗 Webhook Routes Reference

| Service       | Method | Route                          |
|---------------|--------|--------------------------------|
| WhatsApp      | GET    | `/api/whatsapp/webhook`        |
| WhatsApp      | POST   | `/api/whatsapp/webhook`        |
| Chat          | POST   | `/api/chat/webhook`            |
| Voice         | POST   | `/api/voice/process`           |
| Health Check  | GET    | `/health`                      |

---

## ⚙️ Environment Variables

After getting your ngrok URL, update `backend/.env`:

```env
# Public tunnel URL (updated automatically by npm run tunnel:smart)
PUBLIC_URL="https://abc123.ngrok-free.app"

# Frontend URL for product links in WhatsApp messages
FRONTEND_URL="http://localhost:3000"

# WhatsApp verification token (must match Meta portal)
WHATSAPP_WEBHOOK_VERIFY_TOKEN="custom_verify_token"

# From Meta Developer Portal → WhatsApp → API Setup
WHATSAPP_API_TOKEN="your_permanent_access_token"
WHATSAPP_PHONE_NUMBER_ID="your_phone_number_id"
```

---

## 🧪 Testing Webhook Endpoints

### Test GET Verification (simulates Meta's check):

```bash
curl "https://abc123.ngrok-free.app/api/whatsapp/webhook?hub.mode=subscribe&hub.verify_token=custom_verify_token&hub.challenge=CHALLENGE_STRING"
# Expected: CHALLENGE_STRING (200 OK)
```

### Test POST Webhook (simulates incoming WhatsApp message):

```bash
curl -X POST https://abc123.ngrok-free.app/api/whatsapp/webhook \
  -H "Content-Type: application/json" \
  -d '{
    "object": "whatsapp_business_account",
    "entry": [{
      "changes": [{
        "value": {
          "metadata": { "phone_number_id": "123456" },
          "messages": [{
            "from": "919876543210",
            "type": "text",
            "text": { "body": "Hello Krishi Sakha!" }
          }]
        }
      }]
    }]
  }'
# Expected: "EVENT_RECEIVED" (200 OK)
```

---

## 🔄 Dynamic URL Handling

The `FRONTEND_URL` and `PUBLIC_URL` env vars are read at runtime, so:

- **No hardcoded `localhost` URLs** in webhook responses
- Product links in WhatsApp replies use `FRONTEND_URL`
- The tunnel script auto-updates `PUBLIC_URL` in `.env` on each start

---

## 🌩️ Alternatives to Ngrok

| Tool              | Command                          | Notes                     |
|-------------------|----------------------------------|---------------------------|
| **Ngrok** (free)  | `npx ngrok http 3001`            | Random URL on free tier   |
| **Ngrok** (paid)  | Configured static domain         | Stable URL                |
| **LocalTunnel**   | `npx localtunnel --port 3001`    | No signup needed          |
| **Cloudflare**    | `npx cloudflared tunnel --url http://localhost:3001` | Fast, free |

---

## 🚀 Production

Replace Ngrok with a proper reverse proxy:

```nginx
server {
    listen 443 ssl;
    server_name api.krishisakha.com;

    location / {
        proxy_pass http://localhost:3001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

Update `.env`:
```env
PUBLIC_URL="https://api.krishisakha.com"
FRONTEND_URL="https://krishisakha.com"
```
