import { z } from 'zod';

const ZodDateString = z.preprocess(
  (arg) => (arg instanceof Date ? arg.toISOString() : arg),
  z.string().datetime({ offset: true })
);

// ─── Enums ────────────────────────────────────────────────────────────────────

export const StatusEnum = z.enum([
  'backlog', 'todo', 'in-progress', 'blocked', 'review', 'done', 'cancelled',
]);

export const PriorityEnum = z.enum(['low', 'medium', 'high', 'critical']);

export const ActorTypeEnum = z.enum(['human', 'agent', 'ci']);

export const CommentTypeEnum = z.enum([
  'comment', 'status-change', 'assignment', 'handoff', 'system',
]);

// ─── Sub-schemas ──────────────────────────────────────────────────────────────

export const ActorSchemaRaw = z.object({
  type: ActorTypeEnum,
  id: z.string(),
  run: z.string().optional(),
});
export const ActorSchema = z.preprocess(
  (val) => typeof val === 'string' ? { type: 'human', id: val } : val,
  ActorSchemaRaw
);

export const AssigneeSchemaRaw = z.object({
  type: z.enum(['human', 'agent', 'unassigned']),
  id: z.string().default(''),
  run: z.string().optional(),
  claimed_at: ZodDateString.optional(),
});
export const AssigneeSchema = z.preprocess(
  (val) => typeof val === 'string' ? { type: val === 'unassigned' ? 'unassigned' : 'human', id: val === 'unassigned' ? '' : val } : val,
  AssigneeSchemaRaw
);

export const CommentSchema = z.object({
  id: z.string(),
  at: ZodDateString,
  author: ActorSchema,
  body: z.string(),
  type: CommentTypeEnum,
});

export const SessionSchema = z.object({
  started: ZodDateString,
  ended: ZodDateString.optional(),
  actor: z.string(),
});

export const TimeTrackingSchema = z.object({
  started_at: ZodDateString.nullable(),
  paused_at: ZodDateString.nullable(),
  completed_at: ZodDateString.nullable(),
  sessions: z.array(SessionSchema).default([]),
  total_seconds: z.number().default(0),
});

export const ContextHandoffSchema = z.object({
  summary: z.string(),
  progress_pct: z.number().min(0).max(100),
  blocked_on: z.string().nullable(),
  files_touched: z.array(z.string()).default([]),
  next_steps: z.string(),
  partial_output: z.string().nullable(),
  written_at: ZodDateString,
  written_by: ActorSchema,
});

// ─── Root Task Schema ─────────────────────────────────────────────────────────

export const TaskSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().default(''),
  status: StatusEnum,
  priority: PriorityEnum.default('medium'),
  labels: z.array(z.string()).default([]),
  estimate: z.string().optional(),
  created_at: ZodDateString.default(() => new Date().toISOString()),
  updated_at: ZodDateString.default(() => new Date().toISOString()),
  due_at: ZodDateString.nullable().optional(),
  created_by: ActorSchema.default({ type: 'human', id: 'legacy' }),
  assigned_to: AssigneeSchema.default({ type: 'unassigned', id: '' }),
  depends_on: z.array(z.string()).default([]),
  spawned_from: z.string().nullable().optional(),
  time_tracking: TimeTrackingSchema.default({ started_at: null, paused_at: null, completed_at: null, sessions: [], total_seconds: 0 }),
  comments: z.array(CommentSchema).default([]),
  context_handoff: ContextHandoffSchema.optional(),
  metadata: z.record(z.unknown()).default({}),
});

// ─── TypeScript Types ─────────────────────────────────────────────────────────

export type Status = z.infer<typeof StatusEnum>;
export type Priority = z.infer<typeof PriorityEnum>;
export type ActorType = z.infer<typeof ActorTypeEnum>;
export type CommentType = z.infer<typeof CommentTypeEnum>;
export type Actor = z.infer<typeof ActorSchemaRaw>;
export type Assignee = z.infer<typeof AssigneeSchemaRaw>;
export type Comment = z.infer<typeof CommentSchema>;
export type Session = z.infer<typeof SessionSchema>;
export type TimeTracking = z.infer<typeof TimeTrackingSchema>;
export type ContextHandoff = z.infer<typeof ContextHandoffSchema>;
export type Task = z.infer<typeof TaskSchema> & {
  _project?: string;
  _filePath?: string; // Absolute path to the file on disk
  _mtime?: string;    // ISO string of file system mtime
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

export const ALL_STATUSES = StatusEnum.options;
export const ALL_PRIORITIES = PriorityEnum.options;

export function defaultTimeTracking(): TimeTracking {
  return {
    started_at: null,
    paused_at: null,
    completed_at: null,
    sessions: [],
    total_seconds: 0,
  };
}

export function defaultAssignee(): Assignee {
  return { type: 'unassigned', id: '' };
}
