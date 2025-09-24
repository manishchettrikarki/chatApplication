import { Schema, Document } from "mongoose";

export interface IMessage {
  sender: Schema.Types.ObjectId;
  receiver: Schema.Types.ObjectId;
  text?: string;
  fileUrl?: string;
  fileName?: string;
  fileType?: string;
  createdAt: Date;
}

export interface IMessageSchema extends IMessage, Document {}

export const messageSchema = new Schema<IMessageSchema>(
  {
    sender: { type: Schema.Types.ObjectId, ref: "User", required: true },
    receiver: { type: Schema.Types.ObjectId, ref: "User", required: true },
    text: { type: String },
    fileUrl: { type: String },
    fileName: { type: String },
    fileType: { type: String },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);
