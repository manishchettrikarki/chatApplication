import mongoose, { Model } from "mongoose";
import { IRegisterUserSchema, userSchema } from "./user.schema";

//
export type IUserModel = Model<IRegisterUserSchema>;

//
export const UserModel: IUserModel = mongoose.model<IRegisterUserSchema>(
  "User",
  userSchema
);
