// Fastest Nested JSON Flattener to Dotted CSV
//
// Design (speed-first, correctness-exact):
//  - JSON.parse (native, fastest way to decode) + one recursive flatten pass.
//  - Columns interned in a Map<string, number> (first-seen index); __proto__ /
//    constructor keys are safe because Map keys are never prototype lookups.
//  - Each row is a sparse array indexed by interned column index, plus a list
//    of the column indexes it actually fills (a row never holds two values
//    for one column, so the list has no duplicates).
//  - Numbers are rendered with String(n), which is exactly JSON.stringify(n)
//    for numbers (1e+21, 1e-7, -2.5, 0.000001). Arrays via JSON.stringify.
//  - One regex test per non-empty cell decides CSV quoting; quoting itself
//    only runs when needed.
//  - Rows are emitted two ways: sparse rows (few filled cells among many
//    columns) walk only their filled cells in sorted-column order, emitting
//    the empty runs with String.repeat; dense rows use the plain parts+join
//    loop. Either way the bytes are identical.
//  - Columns are sorted once at the end with JS default UTF-16 order, via an
//    index permutation, so rows are never re-flattened or copied.

import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const NEED_QUOTE = /[",\r\n]/;

function quote(s) {
  return '"' + s.replace(/"/g, '""') + '"';
}

function field(s) {
  return NEED_QUOTE.test(s) ? quote(s) : s;
}

const inName = readdirSync('/input')[0];
const rows = JSON.parse(readFileSync('/input/' + inName, 'utf8'));

const colIndex = new Map();
const cols = [];

function intern(name) {
  let i = colIndex.get(name);
  if (i === undefined) {
    i = cols.length;
    colIndex.set(name, i);
    cols.push(name);
  }
  return i;
}

// Flatten one row object into `cells` (sparse, indexed by interned column)
// and record every column index the row fills in `idxs`.
function flatten(obj, prefix, cells, idxs) {
  const keys = Object.keys(obj);
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    const v = obj[k];
    const name = prefix + k;
    if (v !== null && typeof v === 'object') {
      if (Array.isArray(v)) {
        const ci = intern(name);
        cells[ci] = JSON.stringify(v);
        idxs.push(ci);
      } else {
        flatten(v, name + '.', cells, idxs);
      }
    } else if (typeof v === 'string') {
      const ci = intern(name);
      cells[ci] = v;
      idxs.push(ci);
    } else if (typeof v === 'number') {
      const ci = intern(name);
      cells[ci] = String(v);
      idxs.push(ci);
    } else if (v === true) {
      const ci = intern(name);
      cells[ci] = 'true';
      idxs.push(ci);
    } else if (v === false) {
      const ci = intern(name);
      cells[ci] = 'false';
      idxs.push(ci);
    } else {
      // null: names the column, cell stays empty.
      intern(name);
    }
  }
}

const n = rows.length;
const allCells = new Array(n);
const allIdxs = new Array(n);
for (let r = 0; r < n; r++) {
  const cells = [];
  const idxs = [];
  flatten(rows[r], '', cells, idxs);
  allCells[r] = cells;
  allIdxs[r] = idxs;
}

// Sort columns in JS default order (UTF-16 code units, whole names) via an
// index permutation; `ord[j]` = interned index of the j-th sorted column,
// `pos[old]` = sorted position of interned index `old`.
const m = cols.length;
const ord = new Array(m);
for (let i = 0; i < m; i++) ord[i] = i;
ord.sort((a, b) => {
  const x = cols[a];
  const y = cols[b];
  return x < y ? -1 : x > y ? 1 : 0;
});
const pos = new Array(m);
for (let j = 0; j < m; j++) pos[ord[j]] = j;

const lines = new Array(n + 1);
{
  const head = new Array(m);
  for (let j = 0; j < m; j++) head[j] = field(cols[ord[j]]);
  lines[0] = head.join(',');
}
const emptyLine = m > 0 ? ','.repeat(m - 1) : '';
for (let r = 0; r < n; r++) {
  const cells = allCells[r];
  const idxs = allIdxs[r];
  const k = idxs.length;
  if (k === 0) {
    lines[r + 1] = emptyLine;
    continue;
  }
  if (k * 2 < m) {
    // Sparse row: walk only the filled cells, in sorted-column order.
    idxs.sort((a, b) => pos[a] - pos[b]);
    let line = ','.repeat(pos[idxs[0]]);
    let prev = pos[idxs[0]];
    line += field(cells[idxs[0]]);
    for (let t = 1; t < k; t++) {
      const ci = idxs[t];
      const p = pos[ci];
      line += ','.repeat(p - prev);
      line += field(cells[ci]);
      prev = p;
    }
    line += ','.repeat(m - 1 - prev);
    lines[r + 1] = line;
  } else {
    // Dense row: plain scan over all columns.
    const parts = new Array(m);
    for (let j = 0; j < m; j++) {
      const c = cells[ord[j]];
      parts[j] = c === undefined ? '' : field(c);
    }
    lines[r + 1] = parts.join(',');
  }
}

const outName = inName.endsWith('.in') ? inName.slice(0, -3) + '.out' : inName + '.out';
writeFileSync('/output/' + outName, lines.join('\n') + '\n', 'utf8');
