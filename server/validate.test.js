import test from 'node:test';
import assert from 'node:assert/strict';
import { parseRecord } from './validate.js';
import { resources } from './resources.js';

const leads = resources.leads.fields;

test('unknown columns are dropped', () => {
  const out = parseRecord(leads, { name: 'A', stage: 'New', id: 99, created_at: 'x' });
  assert.deepEqual(out, { name: 'A', stage: 'New' });
});
test('required and option values are enforced', () => {
  assert.throws(() => parseRecord(leads, { stage: 'New' }));
  assert.throws(() => parseRecord(leads, { name: 'A', stage: 'Maybe' }));
});
test('partial update changes only what was sent', () => {
  assert.deepEqual(parseRecord(leads, { follow_up: '' }, { partial: true }), { follow_up: null });
});
test('impossible dates are rejected', () => {
  assert.throws(() => parseRecord(leads, { follow_up: '2026-02-31' }, { partial: true }));
});
