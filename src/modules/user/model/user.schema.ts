import { Schema, Document, model } from "mongoose";

export interface IRegisterUser {
  email: string;
  fullName: string;
  username: string;
  password: string;
  refreshTokens?: string[];
  isOnline?: boolean;
  lastSeen?: Date;
  socketId?: string;
}
export interface IRegisterUserSchema extends IRegisterUser, Document {}

//
export const userSchema = new Schema<IRegisterUserSchema>(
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
export const UserModel = model<IRegisterUserSchema>("User", userSchema);
