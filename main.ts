// Whitespace Squeezer — one in-place byte pass, zero decode.
//
// The harness hands this program no path argument and does not read
// its stdout. Each run finds the single "<id>.in" file in the input
// directory and writes the normalized bytes to "<id>.out" in the
// output directory, under the same id. MAKEFUN_INPUT_DIR and
// MAKEFUN_OUTPUT_DIR name those directories when set (the local
// driver uses them); in the grader's container they fall back to
// /input and /output.
//
// Normalization, byte by byte: only three byte values are special —
// space (0x20), tab (0x09) and line feed (0x0A). Every run of
// spaces/tabs inside a line collapses to a single space, a run at
// the start or end of a line disappears, empty lines stay empty,
// and the newline structure is preserved exactly, including a
// missing final newline. Every other byte — UTF-8 sequences, a
// byte-order mark, vertical tab, form feed, no-break space,
// carriage return — is ordinary text and passes through unchanged.
//
// Because only those three bytes matter, the text is never decoded
// to a string: no UTF-8 validation, no regular expressions (whose
// backtracking on a 200,000-blank run would be quadratic), no
// splitting into lines or words. The input Buffer is squeezed in
// place in a single left-to-right scan and the surviving prefix is
// written out, so the work is linear and allocates nothing beyond
// the input itself.

import { chmodSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const SPACE = 0x20;
const TAB = 0x09;
const LF = 0x0a;

// Locate the one input file. The id changes from test to test, so
// the directory is listed rather than the name guessed. Entries
// ending in ".in" win; if none does, the first entry is used, so a
// stray naming difference still produces an answer file.
function findInputName(dir) {
  const names = readdirSync(dir);
  for (let i = 0; i < names.length; i++) {
    if (names[i].endsWith(".in")) return names[i];
  }
  return names[0];
}

// Squeeze buf in place and return the length of the normalized
// prefix. One state value describes the current line:
//
//   0 — nothing kept yet on this line; blanks owe nothing, which
//       is what trims leading blanks.
//   1 — a word byte has been kept and no blank run follows it yet.
//   2 — a blank run after a word owes exactly one space, paid only
//       when the next ordinary byte arrives. If the line (or the
//       file) ends first, the debt is dropped, which is what
//       trims trailing blanks.
//
// A line feed is copied verbatim and resets the state to 0, so
// empty lines and the final-newline structure survive untouched.
// The write index never passes the read index — output is never
// longer than input — so writing into the same Buffer is safe and
// no second allocation is needed.
//
// Branch order follows byte frequency in real text: almost every
// byte is ordinary and greater than SPACE (letters, digits,
// punctuation, and every byte of a multi-byte UTF-8 sequence), so
// that case is tested first with a single comparison. The rarer
// ordinary bytes below SPACE (carriage return, vertical tab, form
// feed, ...) fall through to the last branch and are kept the
// same way.
function squeeze(buf) {
  const n = buf.length;
  let w = 0;
  let state = 0;
  for (let r = 0; r < n; r++) {
    const b = buf[r];
    if (b > SPACE) {
      if (state === 2) buf[w++] = SPACE;
      buf[w++] = b;
      state = 1;
    } else if (b === SPACE || b === TAB) {
      if (state === 1) state = 2;
    } else if (b === LF) {
      buf[w++] = LF;
      state = 0;
    } else {
      if (state === 2) buf[w++] = SPACE;
      buf[w++] = b;
      state = 1;
    }
  }
  return w;
}

// One run: read the input whole, squeeze it, write the surviving
// prefix under the matching ".out" name. An empty input still
// produces an (empty) output file, because the write happens
// unconditionally with a zero-length view. The mode is pinned to
// 0644 both at creation and with an explicit chmod afterwards,
// since the process umask can mask the creation mode and the
// grader must be able to read the file. Nothing is printed: stdout
// is not the answer, and silence keeps the run far under the
// output cap. The output directory is left exactly as found.
function main() {
  const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const name = findInputName(inDir);
  const buf = readFileSync(inDir + "/" + name);
  const kept = squeeze(buf);
  const outName = name.endsWith(".in") ? name.slice(0, -3) + ".out" : name + ".out";
  const outPath = outDir + "/" + outName;
  writeFileSync(outPath, buf.subarray(0, kept), { mode: 0o644 });
  chmodSync(outPath, 0o644);
}

main();
