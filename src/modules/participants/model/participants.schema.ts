import { Schema, Document, model, Types } from "mongoose";

export interface IConversationParticipant {
  conversationId: Types.ObjectId;
  userId: Types.ObjectId;
  role?: "admin" | "member";
  isTyping?: boolean;
  lastSeenMessageId?: Types.ObjectId;
  unreadCount?: number;
  mutedUntil?: Date;
  pinned?: boolean;
}

export interface IConversationParticipantSchema
  extends IConversationParticipant,
    Document {}

export const conversationParticipantSchema =
  new Schema<IConversationParticipantSchema>(
    {
      conversationId: {
        type: Schema.Types.ObjectId,
        ref: "Conversation",
        required: true,
      },
      userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
      role: { type: String, enum: ["admin", "member"], default: "member" },
      isTyping: { type: Boolean, default: false },
      lastSeenMessageId: { type: Schema.Types.ObjectId, ref: "Message" },
      unreadCount: { type: Number, default: 0 },
      mutedUntil: Date,
      pinned: { type: Boolean, default: false },
    },
    { timestamps: true }
  );

export const ConversationParticipantModel =
  model<IConversationParticipantSchema>(
    "ConversationParticipant",
    conversationParticipantSchema
  );
