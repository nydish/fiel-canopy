'use server';
/**
 * @fileOverview A server-side flow to handle avatar image uploads.
 * This flow bypasses client-side CORS issues by uploading directly from the server.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { v4 as uuidv4 } from 'uuid';
import { adminStorage } from '@/ai/actions'; // Import the initialized admin storage
import { UploadAvatarInputSchema, UploadAvatarOutputSchema } from '@/ai/schemas';
import type { UploadAvatarInput, UploadAvatarOutput } from '@/ai/schemas';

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

            // Make the file public to get a download URL
            await file.makePublic();

            return {
                success: true,
                downloadUrl: file.publicUrl(),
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
