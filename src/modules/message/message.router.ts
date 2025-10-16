import { Router } from "express";
import { authMiddleware } from "../../middleware/authMiddleware";
import { messageController } from ".";
import { upload } from "../../middleware/upload";

export const messageRouter = Router();

// get all messages
messageRouter.get("/chats", authMiddleware, messageController.getChats);

// Send a message
messageRouter.post(
  "/",
  authMiddleware,
  upload.single("file"),
  messageController.sendMessage
);

// Get messages with another user
messageRouter.get(
  "/:userId",
  authMiddleware,
  messageController.getMessagesWithUser
);
