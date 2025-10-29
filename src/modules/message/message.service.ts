import mongoose from "mongoose";
import { IMessage } from "./model/message.schema";
import { MessageModel } from "./model/message.model";
import { SendMessageSchema } from "./message.validation";
import { UserModel } from "../user/model/user.model";
import { UserProfileModel } from "../user/model/user.profile.model";
import { Server as SocketServer } from "socket.io";
import redisClient from "../../configs/redis";
import { getIO } from "../../socket/socket";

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
  // private io: SocketServer;

  // constructor(io: SocketServer) {
  //   this.io = io;
  // }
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

      // 🔹 Lookup sender info (User + Profile merged)
      {
        $lookup: {
          from: "users",
          let: { senderId: "$sender" },
          pipeline: [
            { $match: { $expr: { $eq: ["$_id", "$$senderId"] } } },
            {
              $lookup: {
                from: "userprofiles",
                let: { userId: "$_id" },
                pipeline: [
                  { $match: { $expr: { $eq: ["$user", "$$userId"] } } },
                  { $project: { avatar: 1, _id: 0 } },
                ],
                as: "profile",
              },
            },
            { $unwind: { path: "$profile", preserveNullAndEmptyArrays: true } },
            {
              $project: {
                _id: 1,
                email: 1,
                fullName: 1,
                username: 1,
                avatar: "$profile.avatar",
              },
            },
          ],
          as: "senderInfo",
        },
      },
      { $unwind: "$senderInfo" },

      // 🔹 Lookup receiver info (User + Profile merged)
      {
        $lookup: {
          from: "users",
          let: { receiverId: "$receiver" },
          pipeline: [
            { $match: { $expr: { $eq: ["$_id", "$$receiverId"] } } },
            {
              $lookup: {
                from: "userprofiles",
                let: { userId: "$_id" },
                pipeline: [
                  { $match: { $expr: { $eq: ["$user", "$$userId"] } } },
                  { $project: { avatar: 1, _id: 0 } },
                ],
                as: "profile",
              },
            },
            { $unwind: { path: "$profile", preserveNullAndEmptyArrays: true } },
            {
              $project: {
                _id: 1,
                email: 1,
                fullName: 1,
                username: 1,
                avatar: "$profile.avatar",
              },
            },
          ],
          as: "receiverInfo",
        },
      },
      { $unwind: "$receiverInfo" },

      // 🔹 Group by chatId and get last message
      {
        $group: {
          _id: "$chatId",
          messages: { $push: "$$ROOT" },
          lastMessage: { $last: "$$ROOT" },
          senderInfo: { $first: "$senderInfo" },
          receiverInfo: { $first: "$receiverInfo" },
        },
      },
      { $sort: { "lastMessage.createdAt": -1 } },
    ]);

    return chats;
  }

  //
  async sendMessage(sender: any, data: SendMessageSchema) {
    // console.log(sender, data);
    const io = getIO();
    const { receiverId, text, fileUrl, fileName, fileType } = data;

    const messageData = {
      _id: new mongoose.Types.ObjectId().toString(),
      sender: sender.id,
      receiver: receiverId,
      text,
      fileUrl,
      fileName,
      fileType,
      createdAt: new Date(),
    };

    // 🔹 Cache in Redis
    const chatKey = `chat:${[sender, receiverId].sort().join(":")}`;
    // console.log(chatKey);
    await redisClient.lPush(chatKey, JSON.stringify(messageData));
    await redisClient.lTrim(chatKey, 0, 99);
    console.log("🚀 Emitting private chat to:", sender, receiverId);
    console.log("Active rooms:", Array.from(io.sockets.adapter.rooms.keys()));

    // 🔹 Emit to sender & receiver sockets
    io.to(sender.id).emit("chat:private", messageData);
    io.to(receiverId).emit("chat:private", messageData);

    // 🔹 Persist to DB
    const savedMessage = new MessageModel({
      sender,
      receiver: receiverId,
      text,
      fileUrl,
      fileName,
      fileType,
    });

    await savedMessage.save();
    return savedMessage;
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
