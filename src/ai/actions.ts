'use server';

/**
 * @fileOverview A flow to update all of a user's content (posts, comments) with new profile information.
 * This is designed to be triggered after a user updates their profile.
 * IMPORTANT: This file uses firebase-admin and should only be imported in server-side contexts.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { getFirestore } from 'firebase-admin/firestore';
import { initializeApp, getApps, App } from 'firebase-admin/app';

// Initialize Firebase Admin SDK if not already initialized
let adminApp: App;
if (!getApps().length) {
    adminApp = initializeApp();
} else {
    adminApp = getApps()[0];
}

const db = getFirestore(adminApp);

export const UpdateUserContentInputSchema = z.object({
  userId: z.string().describe('The ID of the user whose content needs to be updated.'),
  newUsername: z.string().describe('The new username to apply to all content.'),
  newAvatarUrl: z.string().describe('The new avatar URL to apply to all content.'),
});
export type UpdateUserContentInput = z.infer<typeof UpdateUserContentInputSchema>;

export const UpdateUserContentOutputSchema = z.object({
  success: z.boolean(),
  postsUpdated: z.number(),
  commentsUpdated: z.number(),
});
export type UpdateUserContentOutput = z.infer<typeof UpdateUserContentOutputSchema>;


async function updateUserContent(input: UpdateUserContentInput): Promise<UpdateUserContentOutput> {
    return updateUserContentFlow(input);
}


const updateUserContentFlow = ai.defineFlow(
  {
    name: 'updateUserContentFlow',
    inputSchema: UpdateUserContentInputSchema,
    outputSchema: UpdateUserContentOutputSchema,
  },
  async ({ userId, newUsername, newAvatarUrl }) => {
    const batch = db.batch();
    let postsUpdated = 0;
    let commentsUpdated = 0;

    try {
      // 1. Update all posts created by the user in the main 'posts' collection
      const postsQuery = db.collection('posts').where('userId', '==', userId);
      const postsSnapshot = await postsQuery.get();
      postsSnapshot.forEach(doc => {
        batch.update(doc.ref, { username: newUsername, avatarUrl: newAvatarUrl });
        postsUpdated++;
      });
      
      // 2. Update all comments made by the user
      const commentsQuery = db.collectionGroup('comments').where('userId', '==', userId);
      const commentsSnapshot = await commentsQuery.get();
      commentsSnapshot.forEach(doc => {
        batch.update(doc.ref, { username: newUsername, avatarUrl: newAvatarUrl });
        commentsUpdated++;
      });
      
      // Also update the denormalized copies in user's private collections if they exist
      // This part can be extended if more denormalization is used.
      
      await batch.commit();
      
      return {
        success: true,
        postsUpdated,
        commentsUpdated,
      };

    } catch (error) {
      console.error('Error updating user content in flow:', error);
      // Don't throw, just return a failure state
      return {
        success: false,
        postsUpdated: 0,
        commentsUpdated: 0,
      };
    }
  }
);


// Server action wrapper
export async function updateUserContentAction(input: UpdateUserContentInput): Promise<UpdateUserContentOutput> {
    console.log("Kicking off user content update...");
    // We don't await this, we want it to run in the background
    updateUserContentFlow(input);
    // Return immediately so the client isn't blocked
    return {
        success: true,
        postsUpdated: -1, // Indicates "in progress"
        commentsUpdated: -1,
    }
}
