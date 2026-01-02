'use server';
import { config } from 'dotenv';
config();

import '@/ai/flows/decode-relationship-implications.ts';
import '@/ai/flows/analyze-message-sentiment.ts';
import '@/ai/flows/generate-relationship-advice.ts';
import '@/ai/flows/upload-avatar.ts';
// We don't import actions.ts here anymore to avoid bundling firebase-admin in client builds
// It is used directly by components as a server action.

    