import { z } from 'zod';

const ZodDateString = z.preprocess(
  (arg) => (arg instanceof Date ? arg.toISOString() : arg),
  z.string().datetime({ offset: true })
);

export const KnowledgeTypeEnum = z.enum([
  'concept', 
  'person', 
  'system', 
  'event', 
  'doc_summary', 
  'technical_spec',
  'meeting_notes'
]);

export const KnowledgeSchema = z.object({
  id: z.string(),
  title: z.string(),
  type: KnowledgeTypeEnum.default('concept'),
  tags: z.array(z.string()).default([]),
  related_tasks: z.array(z.string()).default([]),
  references: z.array(z.string()).default([]),
  sources: z.array(z.string()).default([]),
  created_at: ZodDateString.default(() => new Date().toISOString()),
  updated_at: ZodDateString.default(() => new Date().toISOString()),
  last_synthesized_at: ZodDateString.nullable().optional(),
  metadata: z.record(z.unknown()).default({}),
  description: z.string().default(''), // This will map to the Markdown body
});

export type KnowledgeType = z.infer<typeof KnowledgeTypeEnum>;
export type Knowledge = z.infer<typeof KnowledgeSchema> & {
  _project?: string;
  _filePath?: string;
  _mtime?: string;
};
