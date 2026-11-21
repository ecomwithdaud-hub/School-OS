import { describe, it, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';

describe('Security Hardcoded Data Guard (Part 2 Compliance)', () => {
  const FORBIDDEN_PATTERNS: { name: string; regex: RegExp }[] = [
    { name: 'Old School Acronym (LCPHS)', regex: /\bLCPHS\b/i },
    { name: 'Hardcoded School Name (Lahore Cantt Public High School)', regex: /Lahore Cantt Public High School/i },
    { name: 'Hardcoded Real Bank Account', regex: /0101-0103948291/ },
    { name: 'Hardcoded Real IBAN (Meezan)', regex: /PK\d{2}\s*MEZN\s*\d+/i },
    { name: 'Hardcoded Inspector / Army Title', regex: /Col\.?\s*Asif/i },
    { name: 'Hardcoded Real Personal Names (Old Prototype Staff)', regex: /\b(Sir Asif|Tariq Mehmood|Gul Khan|Ghulam Abbas)\b/i },
    { name: 'Hardcoded Real-looking Lahore CNIC (35201-)', regex: /\b35201-\d{7}-\d\b/ },
  ];

  const ROOT_DIR = path.resolve(__dirname, '../../../../');

  const TARGET_DIRS = [
    path.join(ROOT_DIR, 'apps/api/src'),
    path.join(ROOT_DIR, 'apps/web/src'),
    path.join(ROOT_DIR, 'apps/mobile'),
    path.join(ROOT_DIR, 'packages'),
  ];

  const EXCLUDED_PATTERNS = [
    'node_modules',
    '.next',
    'dist',
    '.git',
    '.turbo',
    'seed.ts',
    'hardcoded-data-guard.spec.ts',
  ];

  function getAllSourceFiles(dir: string, fileList: string[] = []): string[] {
    if (!fs.existsSync(dir)) return fileList;
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (EXCLUDED_PATTERNS.some((pattern) => fullPath.includes(pattern))) {
        continue;
      }
      if (entry.isDirectory()) {
        getAllSourceFiles(fullPath, fileList);
      } else if (
        entry.isFile() &&
        /\.(ts|tsx|js|jsx|json|html|css|prisma)$/.test(entry.name) &&
        !entry.name.endsWith('.spec.ts') // Ignore tests because test assertions might explicitly check rejection of patterns
      ) {
        fileList.push(fullPath);
      }
    }
    return fileList;
  }

  it('should assert 0 occurrences of hardcoded school names, bank accounts, IBANs, inspector titles, or real personal names in all source code', () => {
    const violations: { file: string; line: number; rule: string; match: string }[] = [];

    for (const targetDir of TARGET_DIRS) {
      const files = getAllSourceFiles(targetDir);
      for (const file of files) {
        const content = fs.readFileSync(file, 'utf8');
        const lines = content.split('\n');

        lines.forEach((lineText, idx) => {
          for (const pattern of FORBIDDEN_PATTERNS) {
            const match = pattern.regex.exec(lineText);
            if (match) {
              violations.push({
                file: path.relative(ROOT_DIR, file),
                line: idx + 1,
                rule: pattern.name,
                match: match[0],
              });
            }
          }
        });
      }
    }

    if (violations.length > 0) {
      console.error(`Found ${violations.length} forbidden hardcoded sensitive data violations:`, violations);
    }

    expect(violations).toEqual([]);
  });
});
