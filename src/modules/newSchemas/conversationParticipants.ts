import { Schema, model, Document, Types } from "mongoose";

export interface IConversationParticipant {
  conversation: Types.ObjectId;
  user: Types.ObjectId;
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

const conversationParticipantSchema =
  new Schema<IConversationParticipantSchema>(
    {
      conversation: {
        type: Schema.Types.ObjectId,
        ref: "Conversation",
        required: true,
      },
      user: { type: Schema.Types.ObjectId, ref: "User", required: true },
      role: { type: String, enum: ["admin", "member"], default: "member" },
      isTyping: { type: Boolean, default: false },
      lastSeenMessageId: { type: Schema.Types.ObjectId, ref: "Message" },
      unreadCount: { type: Number, default: 0 },
      mutedUntil: Date,
      pinned: { type: Boolean, default: false },
    },
    { timestamps: true }
  );

conversationParticipantSchema.index(
  { conversation: 1, user: 1 },
  { unique: true }
);

export const ConversationParticipantModel =
  model<IConversationParticipantSchema>(
    "ConversationParticipant",
    conversationParticipantSchema
  );
