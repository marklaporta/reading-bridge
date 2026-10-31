// Blind check of the data items through `claude -p` (Claude subscription, no API
// key), one call per passage, at most 2 at a time. Two gates per item:
//   with data:    a model answers from the text and table; it must pick the key.
//   without data: it answers from the question alone; it must not reliably pick
//                 the key (a data question that needs no data is not one).
// Writes src/content/data/blind.json.
//
//   node scripts/data/blind.mjs [repo root] [--model sonnet] [--effort medium] [--calls 2]
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2);
const opt = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const root = args[0] && !args[0].startsWith('--') ? args[0] : '.';
const model = opt('--model', 'sonnet');
const effort = opt('--effort', 'medium');
const calls = Math.min(2, +opt('--calls', 2));

const bank = JSON.parse(readFileSync(join(root, 'src/content/data/bank.json'), 'utf8'));
const tables = new Map(bank.tables.map((t) => [t.id, t]));

function run(prompt) {
  return new Promise((ok, no) => {
    const child = spawn('claude', ['-p', '--model', model, '--effort', effort, '--output-format', 'json', '--system-prompt', 'You answer multiple-choice reading questions. Your reply ends with one JSON object.', '--tools', '', '--strict-mcp-config', '--setting-sources', '', '--no-session-persistence'], { stdio: ['pipe', 'pipe', 'pipe'] });
    let out = '';
    let err = '';
    child.stdout.on('data', (d) => (out += d));
    child.stderr.on('data', (d) => (err += d));
    child.on('close', (code) => {
      try {
        const r = JSON.parse(out);
        if (r.is_error) throw new Error(r.result);
        ok(JSON.parse(r.result.slice(r.result.lastIndexOf('{"answers"'), r.result.lastIndexOf('}') + 1)));
      } catch (e) {
        no(new Error(`claude exited ${code}: ${e.message} ${err.slice(0, 300)}`));
      }
    });
    child.stdin.end(prompt);
  });
}

const tableText = (t) =>
  [`Table: ${t.title}`, `| ${t.columns.map((c) => c.label + (c.unit ? ` (${c.unit})` : '')).join(' | ')} |`, `|${t.columns.map(() => ' --- ').join('|')}|`, ...t.rows.map((r) => `| ${r.cells.join(' | ')} |`), `Note: ${t.note}`, `Source: ${t.agency}`].join('\n');

/** Choices in a fixed shuffled order per item, so the key is not always A. */
function choices(item) {
  const all = [item.answer, ...item.lures.map(([x]) => x)];
  const k = [...item.id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % 4;
  const order = [...all.slice(1)];
  order.splice(k, 0, all[0]);
  return { order, key: 'ABCD'[k] };
}

function prompt(passage, items, withData) {
  const qs = items.map((it, i) => {
    const { order } = choices(it);
    return `Q${i + 1}. ${it.prompt}\n${order.map((c, j) => `${'ABCD'[j]}) ${c}`).join('\n')}`;
  });
  const material = withData ? `${passage.paragraphs.map((p) => p.join(' ')).join('\n\n')}\n\n${tableText(tables.get(passage.tableId))}\n\n` : 'You are NOT given the text or the table these questions refer to. Answer each with your best guess from the question and choices alone.\n\n';
  const reply = withData ? 'Check each choice against the table briefly, then end with JSON' : 'Reply with JSON only';
  return `${material}${qs.join('\n\n')}\n\n${reply}: {"answers": ["A", ...]} with one letter per question, in order.`;
}

const jobs = [];
for (const p of bank.passages) {
  const items = bank.items.filter((i) => i.passageId === p.id);
  for (const withData of [true, false]) jobs.push({ p, items, withData });
}

const results = {};
let next = 0;
async function worker() {
  while (next < jobs.length) {
    const { p, items, withData } = jobs[next++];
    let r;
    for (let a = 0; ; a++) {
      try {
        r = await run(prompt(p, items, withData));
        break;
      } catch (e) {
        if (a === 3) throw e;
        console.error(`${p.id}: ${e.message}; retrying`);
        await new Promise((ok) => setTimeout(ok, 30000 * 2 ** a));
      }
    }
    items.forEach((it, i) => {
      const got = r.answers?.[i];
      results[it.id] ??= { key: choices(it).key };
      results[it.id][withData ? 'withData' : 'noData'] = got;
    });
    console.log(`${p.id} ${withData ? 'with data' : 'no data'}: ${items.map((it, i) => (r.answers?.[i] === choices(it).key ? '✓' : '✗')).join('')}`);
  }
}
await Promise.all(Array.from({ length: calls }, worker));

for (const r of Object.values(results)) {
  r.answerable = r.withData === r.key;
  r.guessable = r.noData === r.key;
}
writeFileSync(join(root, 'src/content/data/blind.json'), JSON.stringify({ model, effort, results }, null, 1) + '\n');
const bad = Object.entries(results).filter(([, r]) => !r.answerable);
const guess = Object.entries(results).filter(([, r]) => r.guessable);
console.log(`\n${Object.keys(results).length} items; missed with data: ${bad.map(([k]) => k).join(', ') || 'none'}`);
console.log(`right without data: ${guess.length} (${guess.map(([k]) => k).join(', ') || 'none'})`);
