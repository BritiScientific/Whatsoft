import { z } from 'zod';

const blank = (v) => (v === '' || v === undefined ? null : v);
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'use YYYY-MM-DD').refine((s) => !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().startsWith(s), 'invalid date');

function fieldSchema(f) {
  let s;
  if (f.type === 'number') {
    s = z.coerce.number().min(0).max(f.max ?? 9999999999);
    if (f.int) s = s.int().max(f.max ?? 2147483647);
  } else if (f.type === 'ref') s = z.coerce.number().int().positive();
  else if (f.type === 'date') s = date;
  else if (f.type === 'month') s = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'use YYYY-MM');
  else if (f.type === 'email') s = z.email().max(200);
  else if (f.type === 'select') s = z.enum(f.options);
  else s = z.string().trim().max(f.type === 'textarea' ? 4000 : 300);
  if (f.required) return z.preprocess(blank, s);
  return z.preprocess(blank, s.nullable());
}

// Only the declared fields survive, so callers cannot set other columns.
export function parseRecord(fields, body, { partial = false } = {}) {
  const shape = {};
  for (const f of fields) {
    if (partial && !(f.name in body)) continue;
    shape[f.name] = fieldSchema(f);
  }
  const out = z.object(shape).parse(body);
  // Blank optional values fall back to the column default on insert.
  if (!partial) for (const k of Object.keys(out)) if (out[k] === null) delete out[k];
  return out;
}
