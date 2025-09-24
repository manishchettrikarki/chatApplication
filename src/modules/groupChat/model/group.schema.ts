import { Schema, Document } from "mongoose";

//
export interface IGroup {
  name: string;
  admin: Schema.Types.ObjectId;
  members: Schema.Types.ObjectId[];
  createdAt: Date;
}

export interface IGroupSchema extends IGroup, Document {}

export const groupSchema = new Schema<IGroupSchema>(
  {
    name: { type: String, required: true },
    admin: { type: Schema.Types.ObjectId, ref: "User", required: true },
    members: [{ type: Schema.Types.ObjectId, ref: "User", required: true }],
  },
  { timestamps: true }
);
