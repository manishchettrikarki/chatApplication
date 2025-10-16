import mongoose from "mongoose";
import { IMessage } from "./model/message.schema";
import { MessageModel } from "./model/message.model";
import { SendMessageSchema } from "./message.validation";
import { UserModel } from "../user/model/user.model";
import { UserProfileModel } from "../user/model/user.profile.model";

export interface IMessageUserInfo {
  _id: string;
  fullName: string;
  avatar: string;
}

export interface IGetMessagesResponse {
  users: {
    me: IMessageUserInfo;
    other: IMessageUserInfo;
  };
  messages: IMessage[];
}

export interface IMessageService {
  getChats(userId: string): Promise<any>;
  sendMessage(senderId: string, data: SendMessageSchema): Promise<IMessage>;
  getMessages(
    userId: string,
    otherUserId: string
  ): Promise<IGetMessagesResponse>;
}

export class MessageService implements IMessageService {
  //
  async getChats(userId: string) {
    const chats = await MessageModel.aggregate([
      {
        $match: {
          $or: [
            { sender: new mongoose.Types.ObjectId(userId) },
            { receiver: new mongoose.Types.ObjectId(userId) },
          ],
        },
      },
      {
        $addFields: {
          chatId: {
            $cond: {
              if: { $gt: ["$sender", "$receiver"] },
              then: {
                $concat: [
                  { $toString: "$receiver" },
                  "_",
                  { $toString: "$sender" },
                ],
              },
              else: {
                $concat: [
                  { $toString: "$sender" },
                  "_",
                  { $toString: "$receiver" },
                ],
              },
            },
          },
        },
      },
      // Lookup sender info with selected fields
      {
        $lookup: {
          from: "users",
          let: { senderId: "$sender" },
          pipeline: [
            { $match: { $expr: { $eq: ["$_id", "$$senderId"] } } },
            { $project: { email: 1, fullName: 1, username: 1 } },
          ],
          as: "senderInfo",
        },
      },
      { $unwind: "$senderInfo" },

      // Lookup receiver info with selected fields
      {
        $lookup: {
          from: "users",
          let: { receiverId: "$receiver" },
          pipeline: [
            { $match: { $expr: { $eq: ["$_id", "$$receiverId"] } } },
            { $project: { email: 1, fullName: 1, username: 1 } },
          ],
          as: "receiverInfo",
        },
      },
      { $unwind: "$receiverInfo" },

      {
        $group: {
          _id: "$chatId",
          messages: { $push: "$$ROOT" },
          lastMessage: { $last: "$$ROOT" },
          participants: {
            $addToSet: {
              sender: "$senderInfo",
              receiver: "$receiverInfo",
            },
          },
        },
      },
      { $sort: { "lastMessage.createdAt": -1 } },
    ]);

    return chats;
  }

  //
  async sendMessage(senderId: string, data: SendMessageSchema) {
    if (
      !mongoose.Types.ObjectId.isValid(senderId) ||
      !mongoose.Types.ObjectId.isValid(data.receiverId)
    ) {
      throw new Error("Invalid senderId or receiverId");
    }

    const message = new MessageModel({
      sender: new mongoose.Types.ObjectId(senderId),
      receiver: new mongoose.Types.ObjectId(data.receiverId),
      text: data.text,
      fileUrl: data.fileUrl,
      fileName: data.fileName,
      fileType: data.fileType,
    });

    await message.save();
    return message;
  }

  //
  async getMessages(userId: string, otherUserId: string) {
    const messages = await MessageModel.find({
      $or: [
        { sender: userId, receiver: otherUserId },
        { sender: otherUserId, receiver: userId },
      ],
    }).sort({ createdAt: 1 });

    // Fetch both users' info in parallel
    const [user, userProfile, otherUser, otherUserProfile] = await Promise.all([
      UserModel.findById(userId).select("fullName"),
      UserProfileModel.findOne({ user: userId }).select("avatar"),
      UserModel.findById(otherUserId).select("fullName"),
      UserProfileModel.findOne({ user: otherUserId }).select("avatar"),
    ]);

    return {
      users: {
        me: {
          _id: userId,
          fullName: user?.fullName || "",
          avatar: userProfile?.avatar || "",
        },
        other: {
          _id: otherUserId,
          fullName: otherUser?.fullName || "",
          avatar: otherUserProfile?.avatar || "",
        },
      },
      messages,
    };
  }
}
