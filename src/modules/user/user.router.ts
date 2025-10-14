import { Router } from "express";
import { authMiddleware } from "../../middleware/authMiddleware";
import { userController } from ".";
import validateBody from "../../utils/validators/validateReqBody";
import { updateUserSchema } from "./user.validation";
import { upload } from "../../middleware/upload";

export const userProfileRouter = Router();

//
userProfileRouter.get("/", authMiddleware, userController.getAllUsers);

//
// userProfileRouter.get("/me", authMiddleware, userController.getMe);

//
userProfileRouter.get("/profile", authMiddleware, userController.getProfile);

//
userProfileRouter.patch(
  "/profile",
  authMiddleware,
  upload.single("avatar"),
  validateBody(updateUserSchema),
  userController.updateProfile
);

//
userProfileRouter.post(
  "/friends/request",
  authMiddleware,
  userController.sendFriendRequest
);

//
userProfileRouter.post(
  "/friends/accept",
  authMiddleware,
  userController.acceptFriendRequest
);

//
userProfileRouter.post(
  "/friends/reject",
  authMiddleware,
  userController.rejectFriendRequest
);

//
userProfileRouter.get("/friends", authMiddleware, userController.getFriends);
