'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const tracker = require('./tracker.json');

assert.equal(tracker.components.length, tracker.targetNetNewContracts, 'tracker count differs from the target');
for (const key of ['id', 'identifier']) {
  assert.equal(new Set(tracker.components.map((component) => component[key])).size, tracker.components.length, `duplicate ${key}`);
}

const totals = Object.fromEntries(tracker.statuses.map((status) => [status, 0]));
for (const component of tracker.components) {
  assert(Object.hasOwn(totals, component.status), `unknown status for ${component.id}`);
  totals[component.status]++;
}

const lines = [
  '# Initiative progress',
  '',
  'Generated from [tracker.json](tracker.json) by `render-progress.cjs`.',
  '',
  '| Status | Components |',
  '| --- | ---: |',
  ...Object.entries(totals).map(([status, count]) => `| ${status} | ${count} |`),
  '',
  '## Proposed dependency graph',
  '',
  'Each row points to the components it may compose.',
];

for (const wave of [...new Set(tracker.components.map((component) => component.wave))].sort((a, b) => a - b)) {
  lines.push('', `### Wave ${wave}`, '', '| Identifier | Component | Status | Proposed dependencies |', '| --- | --- | --- | --- |');
  for (const component of tracker.components.filter((entry) => entry.wave === wave)) {
    const dependencies = component.proposedDependencies.map((name) => `\`${name}\``).join(', ') || '—';
    lines.push(`| ${component.id} | \`${component.identifier}\` | ${component.status} | ${dependencies} |`);
  }
}

fs.writeFileSync(path.join(__dirname, 'PROGRESS.md'), `${lines.join('\n')}\n`);
