#!/usr/bin/env node
// The same 40-seed comparison asserted by tests/topics-simulation.test.ts.
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
const { outputFiles } = await build({
  stdin: { contents: "export { topicComparison } from './tests/helpers/topic-sim';", resolveDir: fileURLToPath(new URL('../../', import.meta.url)) },
  bundle: true, platform: 'node', format: 'esm', write: false,
});
const { topicComparison } = await import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].text).toString('base64'));
console.log(JSON.stringify(topicComparison(), null, 2));
