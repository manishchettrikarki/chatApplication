import mongoose from "mongoose";
import redisClient from "../configs/redis";
import { socketAuthenticate } from "./socket.auth";
import { Server as SocketServer, Socket } from "socket.io";
import { GroupModel } from "../modules/groupChat/model/group.model";
import { MessageService } from "../modules/message/message.service";
import { UserProfileModel } from "../modules/user/model/user.profile.model";

const onlineUsers = new Map<string, Set<string>>();

let io: SocketServer;

export const getIO = () => io;

export function initSocket(httpServer: any) {
  io = new SocketServer(httpServer, {
    cors: { origin: "*", methods: ["GET", "POST"] },
  });

  const messageService = new MessageService();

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

    socket.join(user.id);

    console.log("🟢 Joined room:", user.id);

    // Mark user online in DB
    UserProfileModel.findOneAndUpdate(
      { user: user.id },
      { status: "online" },
      { new: true }
    ).catch(console.error);

    // Join all group rooms the user belongs to
    const groups = await GroupModel.find({ members: user.id });
    groups.forEach((group: any) => socket.join(group._id.toString()));

    // Private chat
    socket.on("chat:private", async (payload) => {
      console.log("i am inside chat:private");
      await messageService.sendMessage(user, payload);
    });

    // Group chat
    socket.on("chat:group", async ({ groupId, text }) => {
      const msg = new GroupModel({
        group: groupId,
        sender: user.id,
        text,
      });
      await msg.save();

      io.to(groupId).emit("chat:group", msg);
    });

    // Disconnect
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
