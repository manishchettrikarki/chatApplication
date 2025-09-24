import { Schema, model, Document, Types } from "mongoose";

export interface IUserProfile {
  user: Types.ObjectId;
  bio?: string;
  phone?: string;
  avatar?: string;
  status?: "online" | "offline" | "busy";
  friends?: Types.ObjectId[];
  friendRequestsSent?: Types.ObjectId[];
  friendRequestsReceived?: Types.ObjectId[];
}

export interface IUserProfileSchema extends IUserProfile, Document {}

export const userProfileSchema = new Schema<IUserProfileSchema>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    bio: String,
    phone: String,
    avatar: String,
    status: {
      type: String,
      enum: ["online", "offline", "busy"],
      default: "offline",
    },
    friends: [{ type: Schema.Types.ObjectId, ref: "User" }],
    friendRequestsSent: [{ type: Schema.Types.ObjectId, ref: "User" }],
    friendRequestsReceived: [{ type: Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

export const UserProfileModel = model<IUserProfileSchema>(
  "UserProfile",
  userProfileSchema
);
