import mongoose, { Model } from "mongoose";
import {
  IConversationParticipantSchema,
  conversationParticipantSchema,
} from "./conversationParticipant.schema";

export type IConversationParticipantModel =
  Model<IConversationParticipantSchema>;

export const ConversationParticipantModel: IConversationParticipantModel =
  mongoose.model<IConversationParticipantSchema>(
    "ConversationParticipant",
    conversationParticipantSchema
  );
