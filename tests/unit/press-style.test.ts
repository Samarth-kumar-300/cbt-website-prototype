import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const DIR = join(process.cwd(), 'components/pages/press');

describe('press pages stay consistent with the rest of the site', () => {
  it.each(readdirSync(DIR).filter((f) => f.endsWith('.tsx')))('%s uses no double-line borders', (file) => {
    expect(readFileSync(join(DIR, file), 'utf8')).not.toMatch(/border-double/);
  });
});
