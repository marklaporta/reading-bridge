/// <reference types="vitest/config" />
import { appendFileSync, mkdirSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// Dev-only endpoint: the mock TimeBack adapter posts each event here and we
// append it to logs/timeback-events.jsonl, one JSON object per line.
function timebackMockLog(): Plugin {
  return {
    name: 'timeback-mock-log',
    configureServer(server) {
      server.middlewares.use('/__timeback-mock', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end();
          return;
        }
        let body = '';
        req.on('data', (chunk) => (body += chunk));
        req.on('end', () => {
          try {
            JSON.parse(body);
            mkdirSync('logs', { recursive: true });
            appendFileSync('logs/timeback-events.jsonl', body.replace(/\n/g, ' ') + '\n');
            res.statusCode = 204;
          } catch {
            res.statusCode = 400;
          }
          res.end();
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), timebackMockLog()],
  server: { port: 5173, open: true },
  // Many tests simulate hundreds of questions for many learners: CPU-bound
  // work whose wall time doubles or triples when the suite (or another one)
  // loads the machine. A test checks what the engine serves, never how fast,
  // so one generous limit replaces per-test budgets that flaked under load.
  test: { testTimeout: 300_000, hookTimeout: 300_000 },
});
