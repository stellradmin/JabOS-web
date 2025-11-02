/**
 * Message Validation Schemas
 */

import { z } from "zod";

export const sendMessageSchema = z.object({
  recipientId: z.string().uuid("Invalid recipient ID"),
  subject: z.string().min(1, "Subject is required").max(200, "Subject must be less than 200 characters").optional(),
  content: z.string().min(1, "Message content is required").max(5000, "Message must be less than 5000 characters"),
  parentId: z.string().uuid().optional(), // For threaded conversations
});

export const sendBulkMessageSchema = z.object({
  recipientIds: z.array(z.string().uuid()).min(1, "At least one recipient is required"),
  subject: z.string().min(1, "Subject is required").max(200, "Subject must be less than 200 characters").optional(),
  content: z.string().min(1, "Message content is required").max(5000, "Message must be less than 5000 characters"),
});

export const markMessageReadSchema = z.object({
  messageId: z.string().uuid(),
});

export const deleteMessageSchema = z.object({
  messageId: z.string().uuid(),
});

export const getConversationSchema = z.object({
  userId: z.string().uuid(),
  limit: z.number().int().min(1).max(100).default(50),
  offset: z.number().int().min(0).default(0),
});

export type SendMessageInput = z.infer<typeof sendMessageSchema>;
export type SendBulkMessageInput = z.infer<typeof sendBulkMessageSchema>;
export type MarkMessageReadInput = z.infer<typeof markMessageReadSchema>;
export type DeleteMessageInput = z.infer<typeof deleteMessageSchema>;
export type GetConversationInput = z.infer<typeof getConversationSchema>;
