import { describe, expect, it } from 'vitest';
import { APPLY_FIX_ERROR, applyFixToCode, applyPatchToCode } from './applyFix.js';

const patch = (startLine, endLine, newText) => ({ startLine, endLine, newText });
const finding = (p) => ({ patch: p });

describe('applyFix (patch only)', () => {
  it('replaces a single line', () => {
    expect(applyFixToCode('a = 1\nb = 2\nc = 3\n', finding(patch(2, 2, 'b = 20'))))
      .toEqual({ ok: true, code: 'a = 1\nb = 20\nc = 3\n' });
  });

  it('replaces multiple lines with multiple lines', () => {
    expect(applyPatchToCode('a\nb\nc\nd\n', patch(2, 3, 'x\ny\nz')))
      .toEqual({ ok: true, code: 'a\nx\ny\nz\nd\n' });
  });

  it('replaces the first line', () => {
    expect(applyPatchToCode('old\nb\nc\n', patch(1, 1, 'new')))
      .toEqual({ ok: true, code: 'new\nb\nc\n' });
  });

  it('replaces the last line', () => {
    expect(applyPatchToCode('a\nb\nold\n', patch(3, 3, 'new')))
      .toEqual({ ok: true, code: 'a\nb\nnew\n' });
  });

  it('rejects invalid ranges without modifying the code', () => {
    const code = 'a\nb\nc\n';
    for (const bad of [
      patch(0, 1, 'x'),        // start before 1
      patch(2, 1, 'x'),        // start after end
      patch(1, 4, 'x'),        // end past the last line (split keeps trailing "")
      patch(1.5, 2, 'x'),      // non-integer
      patch(1, Number.NaN, 'x'),
      patch('1', 1, 'x'),      // string, not an integer
      null,
      undefined,
      { startLine: 1, endLine: 1 }, // missing newText
    ]) {
      expect(applyPatchToCode(code, bad)).toEqual({ ok: false, reason: APPLY_FIX_ERROR });
    }
    expect(code).toBe('a\nb\nc\n');
  });

  it('never guesses when a finding has no patch', () => {
    expect(applyFixToCode('print("x")\n', { fixedCode: 'print("y")', line: 1 }))
      .toEqual({ ok: false, reason: APPLY_FIX_ERROR });
    expect(applyFixToCode('print("x")\n', null)).toEqual({ ok: false, reason: APPLY_FIX_ERROR });
  });

  it('empty newText deletes the lines', () => {
    expect(applyPatchToCode('a\nb\nc\n', patch(2, 2, ''))).toEqual({ ok: true, code: 'a\nc\n' });
    expect(applyPatchToCode('a\nb\nc\nd\n', patch(2, 3, ''))).toEqual({ ok: true, code: 'a\nd\n' });
  });

  it('works on text with no trailing newline and adds none', () => {
    const result = applyPatchToCode('a\nb', patch(2, 2, 'B'));
    expect(result).toEqual({ ok: true, code: 'a\nB' });
    expect(result.code.endsWith('\n')).toBe(false);
    expect(applyPatchToCode('print("Hello)', patch(1, 1, 'print("Hello")')))
      .toEqual({ ok: true, code: 'print("Hello")' });
  });

  it('preserves CRLF line endings', () => {
    expect(applyPatchToCode('a\r\nb\r\nc', patch(2, 2, 'B')))
      .toEqual({ ok: true, code: 'a\r\nB\r\nc' });
    expect(applyPatchToCode('a\r\nb\r\n', patch(1, 1, 'x\ny')))
      .toEqual({ ok: true, code: 'x\r\ny\r\nb\r\n' });
  });

  it('replaces a range with fewer or more lines', () => {
    expect(applyPatchToCode('a\nb\nc\n', patch(1, 3, 'only')))
      .toEqual({ ok: true, code: 'only\n' });
    expect(applyPatchToCode('a\nb\n', patch(2, 2, 'x\ny\nz')))
      .toEqual({ ok: true, code: 'a\nx\ny\nz\n' });
  });
});
