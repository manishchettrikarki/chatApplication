import { Router } from "express";
import { authMiddleware } from "../../middleware/authMiddleware";
import { groupChatController } from "./index";
import { upload } from "../../middleware/upload";

export const groupRouter = Router();

groupRouter.post("/", authMiddleware, groupChatController.createGroup);

groupRouter.post(
  "/message",
  authMiddleware,
  upload.single("file"),
  groupChatController.sendGroupMessage
);

groupRouter.get(
  "/:groupId/messages",
  authMiddleware,
  groupChatController.getGroupMessages
);
