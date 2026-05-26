/**
 * start-tunnel.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Starts an Ngrok HTTPS tunnel pointing at the NestJS backend port,
 * then prints all public webhook URLs and writes PUBLIC_URL back to .env.
 *
 * Usage:
 *   node start-tunnel.js
 *
 * Requirements:
 *   npm install -g ngrok          # or just use npx (no install needed)
 *   ngrok config add-authtoken <TOKEN>   # one-time setup (free account)
 */

const { execSync, spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

// ─── Config ──────────────────────────────────────────────────────────────────
const ENV_FILE = path.join(__dirname, '.env');
const PORT = (() => {
  try {
    const raw = fs.readFileSync(ENV_FILE, 'utf8');
    const match = raw.match(/^PORT=(\d+)/m);
    return match ? parseInt(match[1]) : 3001;
  } catch {
    return 3001;
  }
})();

// ─── Helpers ─────────────────────────────────────────────────────────────────
function updateEnvValue(key, value) {
  try {
    let raw = fs.readFileSync(ENV_FILE, 'utf8');
    const regex = new RegExp(`^${key}=.*`, 'm');
    if (regex.test(raw)) {
      raw = raw.replace(regex, `${key}="${value}"`);
    } else {
      raw += `\n${key}="${value}"\n`;
    }
    fs.writeFileSync(ENV_FILE, raw, 'utf8');
    console.log(`✅ Updated ${key} in .env`);
  } catch (e) {
    console.warn(`⚠️  Could not write to .env: ${e.message}`);
  }
}

function printWebhookUrls(publicUrl) {
  const separator = '─'.repeat(60);
  console.log('\n' + separator);
  console.log('🌍  PUBLIC WEBHOOK URLs (copy these to Meta / external services)');
  console.log(separator);
  console.log(`📌  Base URL       : ${publicUrl}`);
  console.log(`📱  WhatsApp WH    : ${publicUrl}/api/whatsapp/webhook`);
  console.log(`💬  Chat WH        : ${publicUrl}/api/chat/webhook`);
  console.log(`🎙️  Voice WH       : ${publicUrl}/api/voice/process`);
  console.log(`🩺  Health Check   : ${publicUrl}/health`);
  console.log(separator);
  console.log('⚙️  Meta Developer Portal → Webhook URL:');
  console.log(`   ${publicUrl}/api/whatsapp/webhook`);
  console.log('⚙️  Verify Token   : custom_verify_token  (see WHATSAPP_WEBHOOK_VERIFY_TOKEN in .env)');
  console.log(separator + '\n');
}

// ─── Main ────────────────────────────────────────────────────────────────────
async function main() {
  console.log(`\n🚇  Starting Ngrok tunnel → http://localhost:${PORT} …\n`);

  // Check if ngrok is available
  try {
    execSync('ngrok version', { stdio: 'ignore' });
  } catch {
    console.log('ℹ️  ngrok not found globally, using npx …');
  }

  // Start ngrok in background and poll its local API for the public URL
  const useNpx = (() => {
    try { execSync('ngrok version', { stdio: 'ignore' }); return false; }
    catch { return true; }
  })();

  const ngrokArgs = useNpx
    ? ['ngrok', 'http', String(PORT), '--log=stdout', '--log-format=json']
    : ['http', String(PORT), '--log=stdout', '--log-format=json'];

  const ngrokBin = useNpx ? 'npx' : 'ngrok';
  const ngrokProc = spawn(ngrokBin, ngrokArgs, {
    stdio: ['ignore', 'pipe', 'pipe'],
    shell: true,
  });

  let urlFound = false;

  ngrokProc.stdout.on('data', (data) => {
    const lines = data.toString().split('\n').filter(Boolean);
    for (const line of lines) {
      try {
        const json = JSON.parse(line);
        // ngrok JSON log emits the URL in the "url" field of "intranetTunnel" or "url" msg
        if (json.url && json.url.startsWith('https://') && !urlFound) {
          urlFound = true;
          const publicUrl = json.url.replace(/\/$/, '');
          updateEnvValue('PUBLIC_URL', publicUrl);
          printWebhookUrls(publicUrl);
        }
      } catch {
        // non-JSON lines: ignore or print
        if (data.toString().includes('url=https://')) {
          const m = data.toString().match(/url=(https:\/\/[^\s]+)/);
          if (m && !urlFound) {
            urlFound = true;
            const publicUrl = m[1].replace(/\/$/, '');
            updateEnvValue('PUBLIC_URL', publicUrl);
            printWebhookUrls(publicUrl);
          }
        }
      }
    }
  });

  ngrokProc.stderr.on('data', (data) => {
    const msg = data.toString();
    if (msg.includes('url=https://')) {
      const m = msg.match(/url=(https:\/\/[^\s]+)/);
      if (m && !urlFound) {
        urlFound = true;
        const publicUrl = m[1].replace(/\/$/, '');
        updateEnvValue('PUBLIC_URL', publicUrl);
        printWebhookUrls(publicUrl);
      }
    }
  });

  // Fallback: poll ngrok local API after 3 seconds
  setTimeout(async () => {
    if (urlFound) return;
    try {
      const http = require('http');
      http.get('http://127.0.0.1:4040/api/tunnels', (res) => {
        let body = '';
        res.on('data', (d) => (body += d));
        res.on('end', () => {
          try {
            const data = JSON.parse(body);
            const tunnel = data.tunnels.find((t) => t.proto === 'https');
            if (tunnel && !urlFound) {
              urlFound = true;
              const publicUrl = tunnel.public_url.replace(/\/$/, '');
              updateEnvValue('PUBLIC_URL', publicUrl);
              printWebhookUrls(publicUrl);
            }
          } catch {}
        });
      }).on('error', () => {
        if (!urlFound) {
          console.log('ℹ️  Could not auto-detect URL. Check the ngrok output above.');
          console.log('   Then manually update PUBLIC_URL in backend/.env');
        }
      });
    } catch {}
  }, 5000);

  ngrokProc.on('close', (code) => {
    console.log(`\n🔴  Ngrok tunnel closed (exit code: ${code})`);
    process.exit(code ?? 0);
  });

  process.on('SIGINT', () => {
    console.log('\n👋  Shutting down tunnel…');
    ngrokProc.kill();
  });
}

main().catch((e) => {
  console.error('❌ Fatal error:', e);
  process.exit(1);
});
