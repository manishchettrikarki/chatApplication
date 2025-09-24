import { Schema, Document, Types } from "mongoose";

export interface IGroupMessage {
  group: Types.ObjectId;
  sender: Types.ObjectId;
  text?: string;
  file?: string;
  createdAt: Date;
}

export interface IGroupMessageSchema extends IGroupMessage, Document {}

export const groupMessageSchema = new Schema<IGroupMessageSchema>(
  {
    group: { type: Schema.Types.ObjectId, ref: "Group", required: true },
    sender: { type: Schema.Types.ObjectId, ref: "User", required: true },
    text: { type: String },
    file: { type: String },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);
