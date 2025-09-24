import mongoose, { Model } from "mongoose";
import { IGroupMessageSchema, groupMessageSchema } from "./groupMessage.schema";

export type IGroupMessageModel = Model<IGroupMessageModel>;

export const GroupMessageModel = mongoose.model<IGroupMessageSchema>(
  "GroupMessage",
  groupMessageSchema
);
