import { z } from 'zod';
import { App } from 'firebase-admin/app';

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


export const UploadAvatarInputSchema = z.object({
  userId: z.string().describe("The user's ID."),
  fileName: z.string().describe('The name of the file to upload.'),
  contentType: z.string().describe('The MIME type of the file.'),
  dataBase64: z.string().describe('The Base64-encoded file data.'),
  adminApp: z.custom<App>(), // Add adminApp to schema
});
export type UploadAvatarInput = z.infer<typeof UploadAvatarInputSchema>;

export const UploadAvatarOutputSchema = z.object({
  success: z.boolean(),
  downloadUrl: z.string().optional(),
  error: z.string().optional(),
});
export type UploadAvatarOutput = z.infer<typeof UploadAvatarOutputSchema>;
