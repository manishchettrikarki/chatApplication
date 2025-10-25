import { Schema, Document, model, Types } from "mongoose";

export interface IMessage {
  conversationId: Types.ObjectId;
  senderId: Types.ObjectId;
  text?: string;
  attachments?: any[];
  replyTo?: Types.ObjectId;
  reactions?: Record<string, string[]>;
  deletedAt?: Date;
}

export interface IMessageSchema extends IMessage, Document {}

export const messageSchema = new Schema<IMessageSchema>(
  {
    conversationId: {
      type: Schema.Types.ObjectId,
      ref: "Conversation",
      required: true,
    },
    senderId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    text: String,
    attachments: [{ type: Schema.Types.Mixed }],
    replyTo: { type: Schema.Types.ObjectId, ref: "Message" },
    reactions: { type: Schema.Types.Mixed },
    deletedAt: Date,
  },
  { timestamps: true }
);

export const MessageModel = model<IMessageSchema>("Message", messageSchema);
