# nested-json-flattener

[![make.fun · u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/febry10/nested-json-flattener/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/febry10/nested-json-flattener/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)

Entry for the make.fun bounty **"Fastest Nested JSON Flattener to Dotted CSV"**
(`u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce`, $2 pot, closes 19 Dec 2026 11:00 WIB).

`main.ts` (Node 22, stdlib only) reads one test JSON array from `/input/<id>.in`
and writes the flattened dotted-column CSV to `/output/<id>.out` — least CPU
time wins. Design: `JSON.parse` + one recursive flatten pass, columns interned
in a `Map`, sparse per-row cells, sorted once with JavaScript's default UTF-16
order. Verified byte-for-byte against an independent oracle on 314 cases
(samples, edges, fuzz) plus a 4.1 MiB stress test; ~250 ms CPU on the heaviest
public practice test.

## Run

```sh
node main.ts   # reads /input/<id>.in, writes /output/<id>.out
```

No network, no dependencies.

## License

MIT
