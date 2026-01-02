'use server';
/**
 * @fileOverview A server-side flow for uploading user avatars to Firebase Storage.
 * This flow bypasses client-side CORS issues by handling the upload on the server.
 */

import { ai } from '@/ai/genkit';
import { UploadAvatarInputSchema, UploadAvatarOutputSchema } from '@/ai/schemas';
import { getStorage } from 'firebase-admin/storage';

const BUCKET_NAME = 'shesays-xhgrh.appspot.com';

export const uploadAvatarFlow = ai.defineFlow(
  {
    name: 'uploadAvatarFlow',
    inputSchema: UploadAvatarInputSchema,
    outputSchema: UploadAvatarOutputSchema,
  },
  async ({ userId, fileName, contentType, dataBase64, adminApp }) => {
    try {
      // Get storage from the passed-in adminApp instance
      const storage = getStorage(adminApp);
      const bucket = storage.bucket(BUCKET_NAME);
      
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
