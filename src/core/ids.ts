import { nanoid } from 'nanoid';

export const generateTaskId = (): string => `TASK-${nanoid(6).toUpperCase()}`;
export const generateKnowledgeId = (): string => `KNOWLEDGE-${nanoid(6).toUpperCase()}`;
export const generateCommentId = (): string => `c_${nanoid(10)}`;
