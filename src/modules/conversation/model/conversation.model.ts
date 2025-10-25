import mongoose, { Model } from "mongoose";
import { IConversationSchema, conversationSchema } from "./conversation.schema";

export type IConversationModel = Model<IConversationSchema>;

export const ConversationModel: IConversationModel =
  mongoose.model<IConversationSchema>("Conversation", conversationSchema);
