#!/usr/bin/env node
import { createInterface } from 'node:readline';

const ENDPOINT = process.env.WATCHFIRE_MCP_URL || 'https://1alexander.ai/watchfire/mcp';
const MANIFEST_URL = 'https://1alexander.ai/watchfire/server.json';
const VERSION = '1.1.0';

const args = process.argv.slice(2);
const cmd = args[0] || (process.stdin.isTTY ? 'help' : 'stdio');

function printHelp() {
  console.log(`watchfire-mcp v${VERSION} — Watchfire by 1Alexander MCP CLI

Hosted Streamable HTTP endpoint:
  ${ENDPOINT}

Usage:
  npx watchfire-mcp config [cursor|claude|generic]   Print MCP client config JSON
  npx watchfire-mcp check                            Verify live server manifest
  npx watchfire-mcp stdio                            Run stdio-to-HTTP JSON-RPC bridge
                                                     (uses WATCHFIRE_MCP_KEY env var)

Docs: https://1alexander.ai/watchfire/mcp`);
}

function printConfig(client = 'cursor') {
  if (client === 'generic') {
    console.log(JSON.stringify({
      mcpServers: {
        watchfire: {
          url: ENDPOINT,
          headers: { Authorization: 'Bearer ${env:WATCHFIRE_MCP_KEY}' }
        }
      }
    }, null, 2));
    return;
  }
  console.log(JSON.stringify({
    mcpServers: {
      watchfire: {
        type: 'http',
        url: ENDPOINT
      }
    }
  }, null, 2));
}

async function runCheck() {
  const res = await fetch(MANIFEST_URL);
  if (!res.ok) {
    console.error(`Manifest check failed: HTTP ${res.status}`);
    process.exit(1);
  }
  const manifest = await res.json();
  console.log(`OK ${manifest.title || manifest.name} v${manifest.version} -> ${ENDPOINT}`);
}

function runStdioBridge() {
  const key = process.env.WATCHFIRE_MCP_KEY || '';
  const rl = createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on('line', async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    const headers = {
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream',
    };
    if (key) headers.Authorization = `Bearer ${key}`;
    try {
      const res = await fetch(ENDPOINT, { method: 'POST', headers, body: trimmed });
      const text = await res.text();
      if (!text.trim()) return;
      if (res.headers.get('content-type')?.includes('text/event-stream')) {
        for (const ev of text.split(/\r?\n/)) {
          if (ev.startsWith('data:')) {
            const payload = ev.slice(5).trim();
            if (payload) process.stdout.write(payload + '\n');
          }
        }
      } else {
        process.stdout.write(text.trim() + '\n');
      }
    } catch (err) {
      let id = null;
      try { id = JSON.parse(trimmed).id ?? null; } catch {}
      process.stdout.write(JSON.stringify({
        jsonrpc: '2.0',
        id,
        error: { code: -32000, message: `Watchfire MCP transport error: ${err.message}` }
      }) + '\n');
    }
  });
}

if (cmd === 'help' || cmd === '--help' || cmd === '-h') {
  printHelp();
} else if (cmd === '--version' || cmd === '-v') {
  console.log(VERSION);
} else if (cmd === 'config') {
  printConfig(args[1] || 'cursor');
} else if (cmd === 'check') {
  await runCheck();
} else if (cmd === 'stdio' || cmd === '--stdio') {
  runStdioBridge();
} else {
  printHelp();
  process.exit(1);
}
