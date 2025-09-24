import mongoose, { Model } from "mongoose";
import { groupSchema, IGroupSchema } from "./group.schema";

export type IGroupModel = Model<IGroupSchema>;

export const GroupModel: IGroupModel = mongoose.model<IGroupSchema>(
  "Group",
  groupSchema
);
