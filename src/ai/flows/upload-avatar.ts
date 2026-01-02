'use server';
/**
 * @fileOverview A server-side flow for uploading user avatars to Firebase Storage.
 * This flow bypasses client-side CORS issues by handling the upload on the server.
 */

import { ai } from '@/ai/genkit';
import { getStorage } from 'firebase-admin/storage';
import { initializeApp, getApps, App } from 'firebase-admin/app';
import { UploadAvatarInputSchema, UploadAvatarOutputSchema } from '@/ai/schemas';

// This file uses firebase-admin, ensure it's only run on the server.

// Initialize Firebase Admin SDK
let adminApp: App;
if (!getApps().length) {
  // Pass the storageBucket to the initialization
  adminApp = initializeApp({
    storageBucket: 'shesays-xhgrh.appspot.com'
  });
} else {
  adminApp = getApps()[0];
}

const storage = getStorage(adminApp);
// Now we can get the default bucket without specifying the name again.
const bucket = storage.bucket();

export const uploadAvatarFlow = ai.defineFlow(
  {
    name: 'uploadAvatarFlow',
    inputSchema: UploadAvatarInputSchema,
    outputSchema: UploadAvatarOutputSchema,
  },
  async ({ userId, fileName, contentType, dataBase64 }) => {
    try {
      const filePath = `avatars/${userId}/${fileName}`;
      const file = bucket.file(filePath);

      const buffer = Buffer.from(dataBase64, 'base64');

      // Upload the file to Firebase Storage
      await file.save(buffer, {
        metadata: {
          contentType: contentType,
        },
      });
      
      // Make the file public and get its URL
      await file.makePublic();
      const downloadUrl = file.publicUrl();

      return {
        success: true,
        downloadUrl: downloadUrl,
      };
    } catch (error) {
      console.error('Error in uploadAvatarFlow:', error);
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
      return {
        success: false,
        error: errorMessage,
      };
    }
  }
);
