import { db } from '../db';
import type { Command } from './engine';
import { lessonProgress, recentMistakes } from './history';
import { practice } from './service';

export const progress = (userId: string) => lessonProgress(db, userId);
export const mistakes = (userId: string) => recentMistakes(db, userId);
export const perform = (userId: string, request: Command | { runId: string }) =>
  practice(db, userId, request);
