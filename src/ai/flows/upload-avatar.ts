'use server';
/**
 * @fileOverview A server-side flow to handle avatar image uploads.
 * This flow bypasses client-side CORS issues by uploading directly from the server.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { v4 as uuidv4 } from 'uuid';
import { initializeApp, getApps, App } from 'firebase-admin/app';
import { getStorage } from 'firebase-admin/storage';
import { UploadAvatarInputSchema, UploadAvatarOutputSchema } from '@/ai/schemas';
import type { UploadAvatarInput, UploadAvatarOutput } from '@/ai/schemas';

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

export async function uploadAvatarFlow(input: UploadAvatarInput): Promise<UploadAvatarOutput> {
    return internalUploadAvatarFlow(input);
}

const internalUploadAvatarFlow = ai.defineFlow(
    {
        name: 'uploadAvatarFlow',
        inputSchema: UploadAvatarInputSchema,
        outputSchema: UploadAvatarOutputSchema,
    },
    async ({ userId, fileDataUri, fileName, contentType }) => {
        try {
            const adminApp = getInitializedAdminApp();
            const adminStorage = getStorage(adminApp);
            const bucketName = 'avatarbucket-01';
            const bucket = adminStorage.bucket();

            // Decode the Base64 data URI
            const base64EncodedImageString = fileDataUri.split(';base64,').pop();
            if (!base64EncodedImageString) {
                throw new Error('Invalid data URI');
            }
            const buffer = Buffer.from(base64EncodedImageString, 'base64');
            
            // Create a unique file path
            const filePath = `avatars/${userId}/${uuidv4()}-${fileName}`;
            const file = bucket.file(filePath);

            // Upload the file buffer
            await file.save(buffer, {
                metadata: {
                    contentType: contentType,
                },
            });

            // With uniform bucket-level access, we don't call makePublic().
            // We construct the URL manually.
            const downloadUrl = `https://storage.googleapis.com/${bucketName}/${filePath}`;

            return {
                success: true,
                downloadUrl: downloadUrl,
            };
        } catch (error) {
            console.error('Error uploading avatar in flow:', error);
            const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
            return {
                success: false,
                error: `Server-side upload failed: ${errorMessage}`,
            };
        }
    }
);
