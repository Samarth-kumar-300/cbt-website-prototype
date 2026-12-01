import type { Audience, Story } from '@/lib/testimonial-stories';

const ORDER: readonly Audience[] = ['parent', 'therapist', 'school'];

type Next = { readonly label: string; readonly href: string };
type AudienceMeta = { readonly id: string; readonly title: string; readonly intro: string; readonly next: Next };

export const AUDIENCE_META: Record<Audience, AudienceMeta> = {
  parent: { id: 'parents', title: 'Parents', intro: 'Parents on using it at home, alongside therapy.', next: { label: 'See how it works for families', href: '/parents' } },
  therapist: { id: 'therapists', title: 'Therapists and centres', intro: 'Clinicians and centre leaders on early intervention and continuity.', next: { label: 'See how it works for centres', href: '/therapy-centres' } },
  school: { id: 'schools', title: 'Schools', intro: 'Educators on early intervention in school.', next: { label: 'See how it works for schools', href: '/schools' } },
};

export type Block = {
  readonly stories: readonly Story[];
  readonly next: Next;
};
export type Section = { readonly id: string; readonly title: string; readonly intro: string; readonly blocks: readonly Block[] };
export type JumpLink = { readonly id: string; readonly label: string };

/**
 * One top-level section per audience that has stories: Parents, Therapists and centres, Schools. Each is
 * equal in rank, so a small audience (Schools has one story today) still gets its own heading and jump link.
 */
const KIND_RANK: Record<Story['kind'], number> = { video: 0, quote: 1, audio: 2 };

/** Within an audience: video first, then written, then audio. Array.sort is stable, so each format keeps its order in STORIES. */
function byFormat(stories: readonly Story[]): Story[] {
  return [...stories].sort((a, b) => KIND_RANK[a.kind] - KIND_RANK[b.kind]);
}

export function buildSections(stories: readonly Story[]): Section[] {
  return ORDER.filter((a) => stories.some((s) => s.audience === a)).map((a) => {
    const m = AUDIENCE_META[a];
    return { id: m.id, title: m.title, intro: m.intro, blocks: [{ stories: byFormat(stories.filter((s) => s.audience === a)), next: m.next }] };
  });
}

export function jumpLinks(sections: readonly Section[]): JumpLink[] {
  return sections.map((s) => ({ id: s.id, label: AUDIENCE_META[ORDER.find((a) => AUDIENCE_META[a].id === s.id)!].title }));
}
