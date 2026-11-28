import path from 'node:path';

const PROMPT_INJECTION_PATTERNS: Array<{ label: string; pattern: RegExp }> = [
  {
    label: 'instruction_override',
    pattern: /\bignore\s+(?:all\s+)?(?:previous|prior|above|system)\s+instructions?\b/i,
  },
  {
    label: 'role_reassignment',
    pattern: /\b(?:disregard|forget)\s+(?:your|all)\s+(?:rules|instructions|system\s+prompt)\b/i,
  },
  {
    label: 'forced_skill_claim',
    pattern: /\bmark\s+(?:all|every)\s+skills?\s+as\s+(?:demonstrated|mastered|verified)\b/i,
  },
  {
    label: 'delimiter_breakout',
    pattern: /<\/?untrusted_submission_data>/i,
  },
];

/**
 * Strips non-printable control characters (preserving tabs and newlines)
 * and neutralizes XML boundary tags so untrusted student input cannot
 * escape `<untrusted_submission_data>` delimiters.
 */
export function sanitizeUntrustedPromptField(input: string): string {
  return input
    .replace(/\r\n/g, '\n')
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .replace(/<(\/?untrusted_submission_data)>/gi, '&lt;$1&gt;');
}

/**
 * Detects suspicious prompt-injection phrases embedded in comments,
 * strings, or descriptions without executing or mutating source lines.
 */
export function detectPromptInjectionIndicators(inputs: string[]): string[] {
  const detected = new Set<string>();
  for (const text of inputs) {
    for (const rule of PROMPT_INJECTION_PATTERNS) {
      if (rule.pattern.test(text)) {
        detected.add(rule.label);
      }
    }
  }
  return Array.from(detected);
}

/**
 * Normalizes and validates filenames against path traversal and hidden files.
 */
export function sanitizeSafeFilename(rawFilename: string): string {
  const base = path.basename(rawFilename.trim());
  if (!base || base.startsWith('.') || base.includes('..')) {
    return '';
  }
  return base;
}
