import { Router } from "express";
import { authMiddleware } from "../../middleware/authMiddleware";
import { messageController } from ".";
import { upload } from "../../middleware/upload";

export const messageRouter = Router();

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
