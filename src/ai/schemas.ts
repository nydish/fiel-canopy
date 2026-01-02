import { z } from 'zod';

// Schema for updating user content (posts, comments)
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


// Schema for uploading a new avatar
export const UploadAvatarInputSchema = z.object({
    userId: z.string(),
    fileDataUri: z.string().describe("A base64 encoded data URI of the image file."),
    fileName: z.string(),
    contentType: z.string(),
});
export type UploadAvatarInput = z.infer<typeof UploadAvatarInputSchema>;

export const UploadAvatarOutputSchema = z.object({
    success: z.boolean(),
    downloadUrl: z.string().optional(),
    error: z.string().optional(),
});
export type UploadAvatarOutput = z.infer<typeof UploadAvatarOutputSchema>;
    