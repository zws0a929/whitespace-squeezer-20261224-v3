# One In-Place Byte Pass, Zero Decode

[![make.fun bounty](https://make.fun/badge/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36/zws0a929/whitespace-squeezer-20261224-v3/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36/zws0a929/whitespace-squeezer-20261224-v3/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36)

An entry for the make.fun bounty
[Whitespace Squeezer: fastest Node 22 normalizer](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36)
on [make.fun](https://make.fun/?ref=81228bnq).

`main.ts` (Node 22, standard library only) normalizes the single
`<id>.in` file in the input directory into `<id>.out` in the
output directory: every run of spaces/tabs inside a line becomes
one space, each line is trimmed, empty lines stay empty, and the
newline structure is preserved exactly. Only the bytes 0x20,
0x09 and 0x0A are special, so the text is never decoded — one
left-to-right pass squeezes the input Buffer in place with a
three-state line machine (nothing kept yet / in a word / one
space owed), and the surviving prefix is written out. No string
decode, no regular expressions, no second allocation; a run of
200,000 blanks costs the same per byte as any other input.

Run it with:

```sh
node main.ts
```

MIT licensed; see `LICENSE`.
