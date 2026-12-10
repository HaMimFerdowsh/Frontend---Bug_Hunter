/**
 * Apply-fix uses finding.patch EXACTLY: replace lines startLine..endLine
 * (1-based, inclusive) with patch.newText. It never guesses from fixedCode
 * or finding.line. Original line endings are preserved, and no trailing
 * newline is added that was not already there.
 */

export const APPLY_FIX_ERROR = 'This fix could not be applied automatically. Copy it instead.';

function detectEol(code) {
  return code.includes('\r\n') ? '\r\n' : '\n';
}

function splitLines(code) {
  // Splitting on the dominant EOL keeps a trailing "" when the text ends
  // with a newline, so join() restores the exact original ending.
  return code.split(/\r\n|\n/);
}

export function isValidPatch(code, patch) {
  if (!patch || typeof patch !== 'object') return false;
  if (typeof code !== 'string') return false;
  if (!Number.isInteger(patch.startLine) || !Number.isInteger(patch.endLine)) return false;
  if (typeof patch.newText !== 'string') return false;
  // A trailing newline terminates the last line; it is not an extra line.
  const lineCount = code === '' ? 0 : splitLines(code).length - (/\n$/.test(code) ? 1 : 0);
  return patch.startLine >= 1 && patch.endLine <= lineCount && patch.startLine <= patch.endLine;
}

export function applyPatchToCode(code, patch) {
  if (!isValidPatch(code, patch)) {
    return { ok: false, reason: APPLY_FIX_ERROR };
  }
  const eol = detectEol(code);
  const lines = splitLines(code);
  const replacement = patch.newText === '' ? [] : patch.newText.split(/\r\n|\n|\r/);
  const next = [
    ...lines.slice(0, patch.startLine - 1),
    ...replacement,
    ...lines.slice(patch.endLine),
  ];
  return { ok: true, code: next.join(eol) };
}

/** Apply a finding's patch. Findings without a patch are never guessed. */
export function applyFixToCode(code, finding) {
  if (!finding?.patch) {
    return { ok: false, reason: APPLY_FIX_ERROR };
  }
  return applyPatchToCode(code, finding.patch);
}
