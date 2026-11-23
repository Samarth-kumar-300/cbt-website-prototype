import { describe, expect, it } from 'vitest';
import { researchCards } from '@/components/pages/research/content';
import { getStudy, STUDIES } from '@/components/pages/research/studies';

const [controlled, observational, cohort] = STUDIES;

describe('research studies', () => {
  it('has one study per Research card, in the same order, at the card hrefs', () => {
    expect(STUDIES.map((s) => `/research/${s.slug}`)).toEqual(researchCards.map((c) => c.href));
    for (const c of researchCards) expect(getStudy(c.href.replace('/research/', ''))).toBeDefined();
  });

  it('returns undefined for an unknown slug', () => {
    expect(getStudy('not-a-study')).toBeUndefined();
  });

  it('gives every study a title, a status line, a button and at least one heading', () => {
    for (const s of STUDIES) {
      expect(s.title).not.toBe('');
      expect(s.status).not.toBe('');
      expect(s.button.href).toMatch(/^https:\/\//);
      expect(s.blocks.some((b) => b.type === 'heading')).toBe(true);
    }
  });

  it('carries the 12-month study findings from the live page', () => {
    const lists = observational.blocks.filter((b) => b.type === 'list');
    expect(lists.flatMap((l) => (l.type === 'list' ? l.items : []))).toContain('Social Age increased by 56.84%');
    expect(observational.status).toBe('Status: Published in JMIR Neurotechnology, 2025; DOI: 10.2196/70589');
    expect(observational.button.label).toBe('View research paper');
  });

  it('carries the cohort study findings and institution from the live page', () => {
    const items = cohort.blocks.flatMap((b) => (b.type === 'list' ? b.items : []));
    expect(items).toContain('Independent task completion increased by 59.56%');
    expect(cohort.blocks).toContainEqual({ type: 'paragraph', text: 'National Institute for the Empowerment of Persons with Intellectual Disabilities (NIEPID), Ministry of Social Justice & Empowerment, Govt. of India' });
    expect(cohort.status).toBe('Status: Completed at NIEPID, 2025');
  });

  it('gates only the 24-week paper download behind an email', () => {
    expect(controlled.button.gate).toBe('email');
    expect(observational.button.gate).toBeUndefined();
    expect(cohort.button.gate).toBeUndefined();
  });

  it('carries the 24-week study from the content PDF', () => {
    expect(controlled.slug).toBe('ai-learning-platform-24-week-controlled-study-niepid');
    expect(controlled.button.label).toBe('Download research paper');
    expect(controlled.button.icon).toBe('download');
    const table = controlled.blocks.find((b) => b.type === 'table');
    expect(table?.type === 'table' && table.columns).toEqual(['Outcome', 'With CognitiveBotics + therapy', 'Therapy alone', 'Result']);
    expect(table?.type === 'table' && table.rows).toHaveLength(5);
    expect(table?.type === 'table' && table.rows.every((r) => r.length === 4)).toBe(true);
    expect(table?.type === 'table' && table.rows[4]).toEqual(['Autism severity (ISAA, lower is better)', '−9.4 points', '−4.7 points', 'p = 0.0043']);
    expect(controlled.blocks).toContainEqual({ type: 'paragraph', text: 'No clinically significant or unexpected adverse events were observed.' });
    expect(controlled.status).toBe('Status: Published in International Journal of Autism and Related Disabilities, 2026; DOI: 10.29011/2475-5605.110176');
    expect(controlled.title.length).toBeGreaterThan(200);
  });
});
