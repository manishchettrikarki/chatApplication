import { Schema, Document, model, Types } from "mongoose";

export interface IConversation {
  type: "direct" | "group";
  name?: string;
  avatar?: string;
  members: Types.ObjectId[];
  createdBy: Types.ObjectId;
  lastMessageId?: Types.ObjectId;
  lastMessageSender?: Types.ObjectId;
  lastMessageText?: string;
  lastMessageCreatedAt?: Date;
}

export interface IConversationSchema extends IConversation, Document {}

export const conversationSchema = new Schema<IConversationSchema>(
  {
    type: { type: String, enum: ["direct", "group"], required: true },
    name: String,
    avatar: String,
    members: [{ type: Schema.Types.ObjectId, ref: "User", required: true }],
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    lastMessageId: { type: Schema.Types.ObjectId, ref: "Message" },
    lastMessageSender: { type: Schema.Types.ObjectId, ref: "User" },
    lastMessageText: String,
    lastMessageCreatedAt: Date,
  },
  { timestamps: true }
);

export const ConversationModel = model<IConversationSchema>(
  "Conversation",
  conversationSchema
);
