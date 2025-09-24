import { z } from "zod";

export const sendMessageSchema = z
  .object({
    receiverId: z.string({ message: "Receiver ID is required" }),
    text: z.string().optional(),
    fileUrl: z.string().optional(),
    fileName: z.string().optional(),
    fileType: z.string().optional(),
  })
  .refine((data) => data.text || data.fileUrl, {
    message: "Either text or file must be provided",
  });

export type SendMessageSchema = z.infer<typeof sendMessageSchema>;
