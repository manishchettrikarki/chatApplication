import { GroupModel } from "./model/group.model";
import { GroupChatController } from "./groupChat.controller";
import { GroupChatService } from "./groupChat.service";
import { UserProfileModel } from "../user/model/user.profile.schema";
import { GroupMessageModel } from "./model/groupMessage.model";

export const groupChatService = new GroupChatService(
  GroupModel,
  UserProfileModel,
  GroupMessageModel
);
export const groupChatController = new GroupChatController(groupChatService);
