import mongoose from "mongoose";
import redisClient from "../configs/redis";
import { socketAuthenticate } from "./socket.auth";
import { Server as SocketServer, Socket } from "socket.io";
import { GroupModel } from "../modules/groupChat/model/group.model";
import { MessageService } from "../modules/message/message.service";
import { UserProfileModel } from "../modules/userProfile/model/userProfile.model";
import { GroupMessageModel } from "../modules/groupChat/model/groupMessage.model";

const onlineUsers = new Map<string, Set<string>>();
const messageService = new MessageService();

export function initSocket(httpServer: any) {
  const io = new SocketServer(httpServer, {
    cors: { origin: "*", methods: ["GET", "POST"] },
  });

  io.use((socket, next) => {
    const token =
      socket.handshake.auth?.token ||
      socket.handshake.headers["authorization"]?.toString().split(" ")[1];

    const user = socketAuthenticate(socket, token);
    if (!user) return next(new Error("Unauthorized"));

    socket.data.user = user;

    if (!onlineUsers.has(user.id)) onlineUsers.set(user.id, new Set());
    onlineUsers.get(user.id)?.add(socket.id);

    next();
  });

  io.on("connection", async (socket: Socket) => {
    const user = socket.data.user;
    console.log(`User connected: ${user.email}`);

    // Mark user online in DB
    UserProfileModel.findOneAndUpdate(
      { user: user.id },
      { status: "online" },
      { new: true }
    ).catch(console.error);

    //Join all group rooms the user belongs to
    const groups = await GroupModel.find({ members: user.id });
    groups.forEach((group: any) => socket.join(group._id.toString()));

    // Private chat
    socket.on(
      "chat:private",
      async ({ to, text, fileUrl, fileName, fileType }) => {
        const messageData = {
          _id: new mongoose.Types.ObjectId().toString(),
          sender: user.id,
          receiver: to,
          text,
          fileUrl,
          fileName,
          fileType,
          createdAt: new Date(),
        };

        const chatKey = `chat:${[user.id, to].sort().join(":")}`;

        //Push message to Redis
        await redisClient.lPush(chatKey, JSON.stringify(messageData));
        await redisClient.lTrim(chatKey, 0, 99);

        //Emit message immediately
        socket.emit("chat:private", messageData);
        onlineUsers
          .get(to)
          ?.forEach((socketId) =>
            io.to(socketId).emit("chat:private", messageData)
          );

        //Push to Redis Queue for async DB save
        await redisClient.lPush("messageQueue", JSON.stringify(messageData));
      }
    );

    // 🔹 Group chat
    socket.on("chat:group", async ({ groupId, text }) => {
      const msg = new GroupMessageModel({
        group: groupId,
        sender: user.id,
        text,
      });
      await msg.save();

      io.to(groupId).emit("chat:group", msg);
    });

    // Handle disconnect
    socket.on("disconnect", () => {
      console.log(`User disconnected: ${user.email}`);
      const userSockets = onlineUsers.get(user.id);
      if (userSockets) {
        userSockets.delete(socket.id);
        if (userSockets.size === 0) {
          onlineUsers.delete(user.id);
          UserProfileModel.findOneAndUpdate(
            { user: user.id },
            { status: "offline", lastActive: new Date() },
            { new: true }
          ).catch(console.error);
        }
      }
    });
  });

  return io;
}
