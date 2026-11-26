import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Source-scan guards for the project-wide rules in the design spec. They are
 * cheap, and they catch at write time the two constraints that drifted during
 * the build: the hover lift leaking onto non-navigating cards, and label maps
 * being copy-pasted into pages instead of living in the string table.
 */
const SRC = join(process.cwd(), 'src');

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) return sourceFiles(full);
    return /\.tsx?$/.test(entry) && !/\.test\.tsx?$/.test(entry) ? [full] : [];
  });
}

const files = sourceFiles(SRC).map((path) => ({ path, source: readFileSync(path, 'utf8') }));

describe('design constraints', () => {
  it('uses the hover lift only on cards that navigate somewhere', () => {
    const offenders = files
      .filter(({ path }) => !path.endsWith(join('ui', 'Card.tsx')))
      .filter(({ source }) => source.includes('interactive'))
      .filter(({ source }) => !source.includes('onClick'))
      .map(({ path }) => path.replace(SRC, 'src'));

    expect(offenders, 'a lifting card must be clickable').toEqual([]);
  });

  it('keeps crop, stage and device-type labels out of pages and components', () => {
    const offenders = files
      .filter(({ path }) => path.includes(join('src', 'pages')) || path.includes(join('src', 'components')))
      .filter(({ source }) => /const\s+(CROP_LABEL|STAGE_LABEL|TYPE_LABEL)\b/.test(source))
      .map(({ path }) => path.replace(SRC, 'src'));

    expect(offenders, 'import the shared label helpers instead').toEqual([]);
  });

  it('declares every domain label in the string table', () => {
    const strings = readFileSync(join(SRC, 'strings.ts'), 'utf8');
    ['Big onion', 'Soil node', 'Weather station', 'Land preparation', 'Flowering'].forEach((label) =>
      expect(strings, `${label} belongs in strings.ts`).toContain(label),
    );
  });
});
