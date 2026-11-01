// Content screen for the youngest readers. Readers move by ability, not age, so a
// 6-year-old can reach any passage up to T3 (and beyond): every mined T0-T3 passage is
// judged against a 6-year-old, by a word list and a model pass (violence, threats,
// self-harm, slurs or ethnic stereotypes, frightening content, romance). T4-T5
// passages are checked for slurs. Failures go to src/content/mined/excluded.json,
// which the app applies before anything else (src/engine/items.ts) and --collect
// leaves out of the bank. Verdicts are saved in src/content/mined/screen.json, so a
// rerun only screens new passages.
//
// usage: node scripts/mine/screen.mjs <repo dir> [--calls 4] [--model sonnet]
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const repo = process.argv[2];
if (!repo) {
  console.error('usage: node scripts/mine/screen.mjs <repo dir> [--calls 4] [--model sonnet]');
  process.exit(1);
}
const args = process.argv.slice(3);
const opt = (name, dflt) => (args.includes(name) ? args[args.indexOf(name) + 1] : dflt);
const CALLS = Number(opt('--calls', 4));
const MODEL = opt('--model', 'sonnet');
const MINED = path.join(repo, 'src/content/mined');
const SCREEN = path.join(MINED, 'screen.json');
const EXCLUDED = path.join(MINED, 'excluded.json');

export const VIOLENCE = /\b(kill(s|ed|ing)?|murder\w*|blood\w*|bleed\w*|stab\w*|shoot|shot|pistol|gun|knife|knives|sword|dagger|slay|slain|slew|drown\w*|hang(ed)?|gallows|whip\w*|flog\w*|scald\w*|torture\w*|corpse|poison\w*|suicide|cut off (his|her) head|devour\w*|burn(ed|t)? (alive|to death))\b/gi;
export const SLURS = /\b(nigger|negro(es)?|darkey|darky|savages?|redskin\w*|squaw|injun|hottentot\w*|coolie|chink|jap|gypsy|gypsies|half-breed|pickaninny)\b/gi;

const text = (p) => p.paragraphs.flat().join(' ');
const hits = (re, s) => [...new Set((s.match(re) ?? []).map((w) => w.toLowerCase()))];

const bands = { T0: [], T1: [], T2: [], T3: [], T4: [], T5: [] };
for (const b of Object.keys(bands)) bands[b] = JSON.parse(fs.readFileSync(path.join(MINED, `${b}.json`), 'utf8')).passages;
const served = new Set(JSON.parse(fs.readFileSync(path.join(MINED, 'bank.json'), 'utf8')).passages.map((p) => p.id));
const verdicts = fs.existsSync(SCREEN) ? JSON.parse(fs.readFileSync(SCREEN, 'utf8')) : {};

// Every T0-T3 passage, served ones first; T4-T5 only where the word list finds a slur.
const young = ['T0', 'T1', 'T2', 'T3'].flatMap((b) => bands[b]);
const older = ['T4', 'T5'].flatMap((b) => bands[b]).filter((p) => hits(SLURS, text(p)).length);
const todo = [...young, ...older].filter((p) => !verdicts[p.id]).sort((a, b) => Number(served.has(b.id)) - Number(served.has(a.id)));

const PROMPT = (batch, older) => `You screen real public-domain passages for a reading app. ${older ? 'These passages are for older children, but check them only for slurs and demeaning racial or ethnic depictions.' : 'The reader may be a 6-year-old child. Judge every passage as if a 6-year-old will read it alone.'}

Exclude a passage if it has any of:
${older ? '- slurs, or racial or ethnic stereotypes or demeaning depictions (including in old-fashioned wording)' : `- violence against people: killing, a weapon used on or aimed at a person, beating or whipping, threats to hurt or kill (especially a child), graphic injury
- self-harm, a wish to die, suicide
- death of a person or a pet told in a way that would upset a young child (a predator eating prey in a nature book is fine if it is not graphic)
- slurs, or racial or ethnic stereotypes or demeaning depictions
- frightening content for a 6-year-old: a child in danger, kidnapping, drowning, being lost and terrified, cruelty
- romance or anything sexual`}
Mild, ordinary things are fine: a fox chasing a rabbit, a child being sad or scolded, a fable where a wolf eats a lamb told plainly, old-fashioned wording.

PASSAGES:
${batch.map((p) => `[${p.id}] ${text(p)}`).join('\n\n')}

Reply with JSON only: {"verdicts":[{"id":"<id>","ok":true,"category":"","quote":""}]}
For each passage not ok, give the category (violence, self-harm, death, slur, frightening, romance) and the shortest quote that shows it.`;

function run(prompt) {
  return new Promise((resolve, reject) => {
    const child = spawn('claude', ['-p', '--model', MODEL, '--effort', 'medium', '--output-format', 'json', '--system-prompt', 'You check reading passages for child safety. Reply with one JSON object only.', '--tools', '', '--strict-mcp-config', '--setting-sources', '', '--no-session-persistence'], { stdio: ['pipe', 'pipe', 'pipe'] });
    let out = '';
    child.stdout.on('data', (d) => (out += d));
    child.on('close', (code) => {
      try {
        const r = JSON.parse(out);
        if (code !== 0 || r.is_error) return reject(new Error(r.result ?? `exit ${code}`));
        const s = r.result;
        resolve(JSON.parse(s.slice(s.indexOf('{'), s.lastIndexOf('}') + 1)));
      } catch (e) {
        reject(new Error(`exit ${code}: ${String(e.message).slice(0, 80)}`));
      }
    });
    child.stdin.end(prompt);
  });
}

// Batches of about 600 words.
const batches = [];
let cur = [];
let words = 0;
for (const p of todo) {
  const isOlder = p.band === 'T4' || p.band === 'T5';
  if (cur.length && (words + p.words > 600 || cur[0].older !== isOlder)) {
    batches.push(cur);
    cur = [];
    words = 0;
  }
  cur.push({ p, older: isOlder });
  words += p.words;
}
if (cur.length) batches.push(cur);
console.log(`${todo.length} passages to screen in ${batches.length} calls`);

let next = 0;
let done = 0;
const save = () => fs.writeFileSync(SCREEN, JSON.stringify(verdicts, null, 1) + '\n');
await Promise.all(
  Array.from({ length: CALLS }, async () => {
    while (next < batches.length) {
      const batch = batches[next++];
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          const r = await run(PROMPT(batch.map((x) => x.p), batch[0].older));
          for (const { p } of batch) {
            const v = (r.verdicts ?? []).find((x) => x.id === p.id);
            if (v) verdicts[p.id] = { band: p.band, ok: !!v.ok && v.ok !== 'false', category: v.category ?? '', quote: v.quote ?? '', model: MODEL, scope: batch[0].older ? 'slurs' : 'young' };
          }
          save();
          break;
        } catch (e) {
          console.log(`  batch ${batch[0].p.id}: ${e.message.slice(0, 100)}`);
          await new Promise((r) => setTimeout(r, 30_000 * (attempt + 1)));
        }
      }
      if (++done % 10 === 0) console.log(`  ${done}/${batches.length}`);
    }
  }),
);

// Excluded: a model verdict against the passage, or, where no verdict exists yet,
// a word-list hit (held until the model screens it).
const excluded = {};
for (const p of [...young, ...older]) {
  const v = verdicts[p.id];
  const words = [...hits(VIOLENCE, text(p)), ...hits(SLURS, text(p))];
  if (v && !v.ok) excluded[p.id] = { band: p.band, reason: `${v.category}: "${v.quote}"`, by: `model (${v.model})`, final: true };
  else if (!v && words.length && (p.band <= 'T3' || hits(SLURS, text(p)).length)) excluded[p.id] = { band: p.band, reason: `word list: ${words.join(', ')}`, by: 'word-list', final: false };
}
fs.writeFileSync(EXCLUDED, JSON.stringify({ note: 'Passages kept out of the app by the content screen (scripts/mine/screen.mjs). final:false means held by the word list until the model screens it.', passages: excluded }, null, 1) + '\n');
const count = (f) => Object.values(excluded).filter(f).length;
console.log(`screened ${Object.keys(verdicts).length}; excluded ${Object.keys(excluded).length} (model ${count((x) => x.final)}, word list pending ${count((x) => !x.final)})`);
