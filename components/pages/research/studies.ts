// Copy from the live detail pages (cognitivebotics.com/resources/research/<slug>), one entry per Research card.
// The page body is a flat list of blocks so the copy stays plain data.
export type StudyBlock =
  | { readonly type: 'heading'; readonly text: string }
  | { readonly type: 'paragraph'; readonly text: string }
  | { readonly type: 'list'; readonly items: readonly string[] }
  | { readonly type: 'table'; readonly caption?: string; readonly columns: readonly string[]; readonly rows: readonly (readonly string[])[] };

export type Study = {
  readonly slug: string;
  readonly pill: string;
  readonly pillBg: string;
  readonly pillColor: string;
  readonly title: string;
  /** The hero button: the live site links both studies to the NIEPID letter and the patent to its PDF. */
  readonly button: {
    readonly label: string;
    readonly href: string;
    /** Defaults to the up-right arrow (opens a page). Use download for a file. */
    readonly icon?: 'download';
    /** email: the button opens a dialog that asks for an email before the href opens in a new tab. Omit for a plain link. */
    readonly gate?: 'email';
  };
  readonly blocks: readonly StudyBlock[];
  readonly status: string;
  readonly metaTitle: string;
  readonly metaDescription: string;
};

export const STUDIES: readonly Study[] = [
  {
    slug: 'ai-learning-platform-24-week-controlled-study-niepid',
    pill: '24-Week Controlled Study',
    pillBg: '#dff4fd',
    pillColor: '#387792',
    title:
      'Effectiveness of an AI-Based Learning Platform in Enhancing Cognitive, Developmental, and Adaptive Skills Among Children with Autism Spectrum Disorder, Developmental Delay, and Intellectual Disability: A Single-Blind Intervention Study',
    button: {
      label: 'Download research paper',
      icon: 'download',
      gate: 'email',
      // TODO swap for the 24-week paper PDF
      href: 'https://d2gq2a16cq5v8g.cloudfront.net/documents/NIEPID_Validation_Letter.pdf',
    },
    blocks: [
      { type: 'heading', text: 'About the study' },
      {
        type: 'paragraph',
        text: 'A 24-week controlled study at NIEPID (Govt of India), Secunderabad, comparing children who used CognitiveBotics alongside conventional therapy with children who received conventional therapy alone.',
      },
      {
        type: 'list',
        items: [
          '60 children, aged 2–8 years, with mild-to-moderate autism, developmental delay or intellectual disability',
          'Two groups of 30: CognitiveBotics plus therapy, and therapy only',
          'Single-blind: the assessing therapist did not know which group each child was in',
          'All 60 children completed the study',
        ],
      },
      { type: 'heading', text: 'How the platform was used' },
      {
        type: 'list',
        items: [
          'At least 4 sessions a week, each up to 30 minutes, with a parent',
          'Gaze detection, pose detection, animation-based games and speech detection',
          'Learning objectives personalised to each child, updated as they were mastered',
          'Parent training videos for home practice, and progress reports for parents and therapists',
        ],
      },
      {
        type: 'paragraph',
        text: 'Assessments: DST, VSMS, ISAA and the CognitiveBotics Checklist, at the start, at 12 weeks and at 24 weeks.',
      },
      { type: 'heading', text: 'Key findings' },
      {
        type: 'paragraph',
        text: 'Children using CognitiveBotics alongside therapy improved significantly more than children receiving therapy alone, on every main outcome.',
      },
      {
        type: 'table',
        caption: 'Outcomes after 24 weeks, with CognitiveBotics plus therapy compared with therapy alone',
        columns: ['Outcome', 'With CognitiveBotics + therapy', 'Therapy alone', 'Result'],
        rows: [
          ['Mental age gain', '+8.0 months', '+5.2 months', 'p = 0.0025'],
          ['Cognitive skills gain', '+103.7 points', '+40.5 points', '2.6× greater (p < 0.00001)'],
          ['Communication skills gain', '+35.7 points', '+14.4 points', '2.5× greater (p = 0.00001)'],
          ['Visuo-motor skills gain', '+47.5 points', '+17.5 points', '2.7× greater (p < 0.00001)'],
          ['Autism severity (ISAA, lower is better)', '−9.4 points', '−4.7 points', 'p = 0.0043'],
        ],
      },
      { type: 'heading', text: 'More practice, bigger gains' },
      {
        type: 'list',
        items: [
          'The more days children used the platform, the greater their cognitive improvement (r = 0.743, p < 0.00001).',
          'Children who practised on more than 80 days gained nearly twice as much (+145 points) as those who practised on 40 days or fewer (+76 points).',
        ],
      },
      { type: 'heading', text: 'Safety and study details' },
      { type: 'paragraph', text: 'No clinically significant or unexpected adverse events were observed.' },
      {
        type: 'list',
        items: [
          'Study period: June 9, 2025 to January 9, 2026',
          'Sponsor: CognitiveBotics Technologies Private Limited; data analysis performed independently by SclinSoft Technologies',
        ],
      },
    ],
    status: 'Status: Published in International Journal of Autism and Related Disabilities, 2026; DOI: 10.29011/2475-5605.110176',
    metaTitle: '24-Week NIEPID Study of an AI Learning Platform',
    metaDescription: 'Findings from a 24-week controlled study at NIEPID: children using an AI learning platform alongside therapy gained more in mental age and cognitive skills.',
  },
  {
    slug: 'effectiveness-of-artificial-intelligence-based-platform-in-administering-therapies-for-children-with-autism-spectrum-disorder-12-month-observational-study',
    pill: '12-Month Observational Study',
    pillBg: '#ddf3f4',
    pillColor: '#10494c',
    title:
      'Effectiveness of Artificial Intelligence-Based Platform in Administering Therapies for Children With Autism Spectrum Disorder: 12-Month Observational Study',
    button: {
      label: 'View research paper',
      href: 'https://d2gq2a16cq5v8g.cloudfront.net/documents/NIEPID_Validation_Letter.pdf',
    },
    blocks: [
      {
        type: 'heading',
        text: 'Methodology',
      },
      {
        type: 'paragraph',
        text: 'A 12-month observational study involving 43 children (aged 2-18 years) diagnosed with ASD.',
      },
      {
        type: 'paragraph',
        text: 'Participants were divided into:',
      },
      {
        type: 'list',
        items: ['Intervention group (n=35): Received standard therapy + CognitiveBotics platform.', 'Control group (n=5): Received only standard therapy.'],
      },
      {
        type: 'paragraph',
        text: 'Standardized assessments used:',
      },
      {
        type: 'list',
        items: [
          'Childhood Autism Rating Scale (CARS)',
          'Vineland Social Maturity Scale (VSMS)',
          'Developmental Screening Test (DST)',
          'Receptive Expressive Emergent Language Test (REEL)',
        ],
      },
      {
        type: 'heading',
        text: 'Key Findings',
      },
      {
        type: 'paragraph',
        text: 'The intervention group showed statistically significant improvements (p < .001) across all domains:',
      },
      {
        type: 'list',
        items: [
          'CARS score reduced by 15.18%',
          'Social Age increased by 56.84%',
          'Developmental Age increased by 46.49%',
          'Receptive Language improved by 56.22%',
          'Expressive Language improved by 59.93%',
        ],
      },
      {
        type: 'paragraph',
        text: 'The control group showed marginal or non-significant changes in these domains.',
      },
    ],
    status: 'Status: Published in JMIR Neurotechnology, 2025; DOI: 10.2196/70589',
    metaTitle: '12-Month Study of an AI Platform for Autism Therapy',
    metaDescription: 'Discover findings from a 12-month observational study evaluating an AI-based platform for administering autism therapies.',
  },

  {
    slug: 'application-of-ai-based-learning-platform-for-children-with-asd-developmental-delay-and-intellectual-disability-a-prospective-cohort-study',
    pill: 'A Prospective Cohort Study',
    pillBg: '#dff4fd',
    pillColor: '#387792',
    title: 'Application of AI-Based Learning Platform for Children with ASD, Developmental Delay, and Intellectual Disability - A Prospective Cohort Study',
    button: {
      label: 'View research paper',
      href: 'https://d2gq2a16cq5v8g.cloudfront.net/documents/NIEPID_Validation_Letter.pdf',
    },
    blocks: [
      {
        type: 'heading',
        text: 'Institution/Partner',
      },
      {
        type: 'paragraph',
        text: 'National Institute for the Empowerment of Persons with Intellectual Disabilities (NIEPID), Ministry of Social Justice & Empowerment, Govt. of India',
      },
      {
        type: 'heading',
        text: 'Methodology',
      },
      {
        type: 'paragraph',
        text: 'A 90-day prospective cohort study with 60 children (mental age 2-7 years) clinically diagnosed with mild to moderate ASD, ID or DD.',
      },
      {
        type: 'paragraph',
        text: 'Participants were divided into:',
      },
      {
        type: 'list',
        items: ['Experimental group (n=30): Received standard therapy + CognitiveBotics platform', 'Control group (n=30): Received only standard therapy'],
      },
      {
        type: 'paragraph',
        text: 'Primary tools used:',
      },
      {
        type: 'list',
        items: ['Developmental Screening Test (DST)', 'Vineland Social Maturity Scale (VSMS)', 'CognitiveBotics Checklist (CBT Checklist)'],
      },
      {
        type: 'heading',
        text: 'Key Findings',
      },
      {
        type: 'paragraph',
        text: 'Statistically significant improvements were observed in the experimental group:',
      },
      {
        type: 'list',
        items: [
          'Developmental Age: +18.93% (p = 0.00003)',
          'Developmental Quotient: +11.23% (p = 0.00006)',
          'Social Age: +12.55% (p = 0.000009)',
          'Social Quotient: +6.39% (p = 0.000014)',
          'Independent task completion increased by 59.56%',
        ],
      },
      {
        type: 'paragraph',
        text: 'The control group showed minor gains in developmental age, and a decline in social quotient.',
      },
    ],
    status: 'Status: Completed at NIEPID, 2025',
    metaTitle: 'AI Learning Platform Cohort Study: ASD and Developmental Delay',
    metaDescription:
      'Read about a prospective cohort study exploring an AI-based learning platform for children with autism, developmental delays and intellectual disabilities.',
  },
];

export function getStudy(slug: string): Study | undefined {
  return STUDIES.find((s) => s.slug === slug);
}
