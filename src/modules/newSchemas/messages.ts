import { Schema, model, Document, Types } from "mongoose";

export interface IMessage {
  conversation: Types.ObjectId;
  sender: Types.ObjectId;
  text?: string;
  attachments?: { fileUrl: string; fileName?: string; fileType?: string }[];
  replyTo?: Types.ObjectId;
  reactions?: { user: Types.ObjectId; emoji: string }[];
  deletedAt?: Date;
}

export interface IMessageSchema extends IMessage, Document {}

const messageSchema = new Schema<IMessageSchema>(
  {
    conversation: {
      type: Schema.Types.ObjectId,
      ref: "Conversation",
      required: true,
    },
    sender: { type: Schema.Types.ObjectId, ref: "User", required: true },
    text: String,
    attachments: [
      {
        fileUrl: String,
        fileName: String,
        fileType: String,
      },
    ],
    replyTo: { type: Schema.Types.ObjectId, ref: "Message" },
    reactions: [
      {
        user: { type: Schema.Types.ObjectId, ref: "User" },
        emoji: String,
      },
    ],
    deletedAt: Date,
  },
  { timestamps: true }
);

messageSchema.index({ conversation: 1, createdAt: -1 });

export const MessageModel = model<IMessageSchema>("Message", messageSchema);
