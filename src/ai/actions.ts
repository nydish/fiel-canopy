'use server';

/**
 * @fileOverview A flow to update all of a user's content (posts, comments) with new profile information.
 * This is designed to be triggered after a user updates their profile.
 * IMPORTANT: This file uses firebase-admin and should only be imported in server-side contexts.
 */

import { ai } from '@/ai/genkit';
import { getFirestore } from 'firebase-admin/firestore';
import { initializeApp, getApps, App, cert } from 'firebase-admin/app';
import { 
    UpdateUserContentInput, 
    UpdateUserContentInputSchema, 
    UpdateUserContentOutput, 
    UpdateUserContentOutputSchema,
    UploadAvatarInput,
    UploadAvatarOutput
} from '@/ai/schemas';
import { uploadAvatarFlow } from '@/ai/flows/upload-avatar';


// Initialize Firebase Admin SDK if not already initialized
// This is used for batch-updating user content (posts, comments) and server-side uploads
let adminApp: App;
if (!getApps().length) {
    // When running in a Google Cloud environment, the SDK can auto-discover credentials.
    // We only need to provide the storage bucket.
    adminApp = initializeApp({
        storageBucket: 'shesays-xhgrh.appspot.com'
    });
} else {
    adminApp = getApps()[0];
}

export const adminDb = getFirestore(adminApp);

const updateUserContentFlow = ai.defineFlow(
  {
    name: 'updateUserContentFlow',
    inputSchema: UpdateUserContentInputSchema,
    outputSchema: UpdateUserContentOutputSchema,
  },
  async ({ userId, newUsername, newAvatarUrl }) => {
    const batch = adminDb.batch();
    let postsUpdated = 0;
    let commentsUpdated = 0;

    try {
      // 1. Update all posts created by the user in the main 'posts' collection
      const postsQuery = adminDb.collection('posts').where('userId', '==', userId);
      const postsSnapshot = await postsQuery.get();
      postsSnapshot.forEach(doc => {
        batch.update(doc.ref, { username: newUsername, avatarUrl: newAvatarUrl });
        postsUpdated++;
      });
      
      // 2. Update all comments made by the user
      const commentsQuery = adminDb.collectionGroup('comments').where('userId', '==', userId);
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


// Export the server action for uploading the avatar
export async function uploadAvatarAction(input: UploadAvatarInput): Promise<UploadAvatarOutput> {
    // Pass the initialized admin app to the flow
    return uploadAvatarFlow({ ...input, adminApp });
}
