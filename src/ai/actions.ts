'use server';

/**
 * @fileOverview Server actions for background tasks and client-server communication.
 * This file uses firebase-admin and should only be imported in server-side contexts.
 */

import { initializeApp, getApps, App, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';
import { 
    UpdateUserContentInput, 
    UpdateUserContentInputSchema, 
    UpdateUserContentOutput, 
    UpdateUserContentOutputSchema,
    UploadAvatarInput,
    UploadAvatarOutput
} from '@/ai/schemas';
import { uploadAvatarFlow } from '@/ai/flows/upload-avatar';
import { ai } from '@/ai/genkit';


// Initialize Firebase Admin SDK if not already initialized
function getInitializedAdminApp(): App {
    if (getApps().length) {
        return getApps()[0];
    }
    return initializeApp({
        projectId: 'shesays-483104',
        storageBucket: 'avatarbucket-01'
    });
}


const updateUserContentFlow = ai.defineFlow(
  {
    name: 'updateUserContentFlow',
    inputSchema: UpdateUserContentInputSchema,
    outputSchema: UpdateUserContentOutputSchema,
  },
  async ({ userId, newUsername, newAvatarUrl }) => {
    const adminApp = getInitializedAdminApp();
    const adminDb = getFirestore(adminApp);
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
      
      await batch.commit();
      
      return {
        success: true,
        postsUpdated,
        commentsUpdated,
      };

    } catch (error) {
      console.error('Error updating user content in flow:', error);
      return {
        success: false,
        postsUpdated: 0,
        commentsUpdated: 0,
      };
    }
  }
);


// Server action wrapper for updating user content
export async function updateUserContentAction(input: UpdateUserContentInput): Promise<UpdateUserContentOutput> {
    console.log("Kicking off user content update...");
    updateUserContentFlow(input);
    return {
        success: true,
        postsUpdated: -1, 
        commentsUpdated: -1,
    }
}

// Server action wrapper for uploading an avatar
export async function uploadAvatarAction(input: UploadAvatarInput): Promise<UploadAvatarOutput> {
    console.log("Kicking off avatar upload...");
    return await uploadAvatarFlow(input);
}
