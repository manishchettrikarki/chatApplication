import mongoose, { Model } from "mongoose";
import { IUserProfileSchema, userProfileSchema } from "./userProfile.schema";

export type IUserProfileModel = Model<IUserProfileSchema>;

export const UserProfileModel: IUserProfileModel =
  mongoose.model<IUserProfileSchema>("UserProfile", userProfileSchema);
