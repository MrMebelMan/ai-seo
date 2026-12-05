import { z } from 'zod';

const headers = z.record(z.string(), z.string());

export const verifiedPage = z.looseObject({
  url: z.string(),
  index: z.number().int().optional(),
  status: z.number().int().optional(),
  finalUrl: z.string().optional(),
  error: z.string().optional(),
  headers: headers.optional(),
  bytes: z.number().optional(),
  hasCspMeta: z.boolean().optional(),
  title: z.string().optional(),
  description: z.string().optional(),
  canonical: z.string().optional(),
  robots: z.string().optional(),
  h1: z.array(z.string()).optional(),
  main: z.number().optional(),
  roleMain: z.number().optional(),
  hasContentTarget: z.boolean().optional(),
  schemaTypes: z.array(z.string()).optional(),
  schemaNodes: z.array(z.unknown()).optional(),
  parseErrors: z.array(z.string()).optional(),
  faqCount: z.number().optional(),
  faqQuestionsInBody: z.array(z.looseObject({ question: z.unknown(), present: z.boolean() })).optional(),
  ogImage: z.string().optional(),
  twitterImage: z.string().optional(),
  dateModified: z.array(z.unknown()).optional(),
  images: z
    .array(
      z.looseObject({
        src: z.string().optional(),
        alt: z.string().optional(),
        width: z.string().optional(),
        height: z.string().optional(),
      }),
    )
    .optional(),
  inlineCssBytes: z.number().optional(),
  blockingExternalScripts: z.array(z.string()).optional(),
  malformedAnchorUrls: z.array(z.string()).optional(),
  scriptContainsMalformedPattern: z.boolean().optional(),
});
export type VerifiedPage = z.infer<typeof verifiedPage>;

export const verification = z.looseObject({
  elapsedMs: z.number().optional(),
  pages: z.array(verifiedPage).default([]),
});
export type Verification = z.infer<typeof verification>;

export const evidenceItem = z.looseObject({
  label: z.string(),
  url: z.string().optional(),
  finalUrl: z.string().optional(),
  status: z.number().int().optional(),
  error: z.string().optional(),
  headers: headers.optional(),
  sitemap: z.looseObject({ type: z.string(), locations: z.array(z.string()).optional() }).optional(),
  page: z.looseObject({ title: z.string().optional() }).optional(),
});
export type EvidenceItem = z.infer<typeof evidenceItem>;

export const manifestJob = z.looseObject({
  name: z.string(),
  phase: z.string().optional(),
  exitCode: z.number().int().nullable().optional(),
  validJson: z.boolean().optional(),
  error: z.string().optional(),
  timedOut: z.boolean().optional(),
  elapsedMs: z.number().optional(),
});
export type ManifestJob = z.infer<typeof manifestJob>;

export const manifest = z.looseObject({
  target: z.string(),
  jobs: z.array(manifestJob).default([]),
  scansMs: z.number().optional(),
  totalMs: z.number().optional(),
  verificationMs: z.number().optional(),
  pipelineWallMs: z.number().optional(),
});
export type Manifest = z.infer<typeof manifest>;

export const finding = z.looseObject({
  rule: z.string().optional(),
  id: z.string().optional(),
  file: z.string().optional(),
  message: z.string().optional(),
});
export type Finding = z.infer<typeof finding>;

/** Scanner output is tool-specific; only `findings` and the Geomark text are read generically. */
export const toolOutput = z.looseObject({
  findings: z.array(finding).optional(),
  markdown: z.unknown().optional(),
});
export type ToolOutput = z.infer<typeof toolOutput>;

export const ultrashipHealth = z.looseObject({
  status_code: z.number().optional(),
  content_length: z.number().optional(),
});
export type UltrashipHealth = z.infer<typeof ultrashipHealth>;

export type Priority = 'P1' | 'P2' | 'P3';

export interface TaskEvidence {
  url: string;
  path: string;
  source?: string;
}

export interface Task {
  id: string;
  title: string;
  priority: Priority;
  confidence: string;
  owner: string;
  effort: string;
  affectedUrls: string[];
  evidence: TaskEvidence[];
  fix: string;
  acceptance: string;
  observations?: string[];
  impact?: string;
  implementationSteps?: string[];
}

export type Disposition =
  'unverified' | 'suppressed' | 'confirmed' | 'review-intent' | 'optional-context-dependent';

export type Verdict = Finding & {
  source: string;
  occurrences: number;
  disposition: Disposition;
  reason: string;
};

export interface Coverage {
  sitemapUrls: number;
  sitemapVerified: number;
  sitemapSuccessful: number;
  sitemapNoindex: number;
  verifiedRequests: number;
  uniqueDestinations: number;
  htmlPages: number;
  indexableHtmlPages: number;
  failedFetches: { url: string; status?: number; error?: string }[];
  scanJobs: number;
  successfulJobs: number;
  failedJobs: string[];
  homepageChallengeSuspected: boolean;
  verificationAvailable: boolean;
  verificationFailed: boolean;
}

export type AuditStatus = 'partial' | 'complete-for-declared-scope';

export interface Analysis {
  target: string;
  coverage: Coverage;
  tasks: Task[];
  verdicts: Verdict[];
  rawFindingCount: number;
  pages: VerifiedPage[];
  sitemapUrls: string[];
  status: AuditStatus;
}
