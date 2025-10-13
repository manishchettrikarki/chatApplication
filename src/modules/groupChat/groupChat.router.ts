import { Router } from "express";
import { authMiddleware } from "../../middleware/authMiddleware";
import { groupController } from "./index";
import { upload } from "../../middleware/upload";

export const groupRouter = Router();

groupRouter.post("/", authMiddleware, groupController.createGroup);

groupRouter.post(
  "/message",
  authMiddleware,
  upload.single("file"),
  groupController.sendGroupMessage
);

groupRouter.get(
  "/:groupId/messages",
  authMiddleware,
  groupController.getGroupMessages
);
