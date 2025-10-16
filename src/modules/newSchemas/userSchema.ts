import { Schema, model, Document } from "mongoose";

export interface IUser {
  email: string;
  fullName: string;
  username: string;
  password: string;
  refreshTokens?: string[];
  isOnline?: boolean;
  lastSeen?: Date;
  socketId?: string;
}

export interface IUserSchema extends IUser, Document {}

const userSchema = new Schema<IUserSchema>(
  {
    email: { type: String, required: true, unique: true },
    fullName: { type: String, required: true },
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    refreshTokens: [{ type: String }],
    isOnline: { type: Boolean, default: false },
    lastSeen: Date,
    socketId: String,
  },
  { timestamps: true }
);

export const UserModel = model<IUserSchema>("User", userSchema);
