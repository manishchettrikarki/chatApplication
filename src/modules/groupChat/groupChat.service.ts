import mongoose from "mongoose";
import { IUserProfileModel } from "../userProfile/model/userProfile.model";
import { IGroupModel } from "./model/group.model";
import { IGroupMessageModel } from "./model/groupMessage.model";

export interface IGroupService {
  createGroup(adminId: string, name: string, memberIds: string[]): Promise<any>;
  sendGroupMessage(
    senderId: string,
    groupId: string,
    text?: string,
    file?: string
  ): Promise<any>;
  getGroupMessages(groupId: string): Promise<any[]>;
}

export class GroupChatService implements IGroupService {
  #profileModel: IUserProfileModel;
  #groupChatModel: IGroupModel;
  #groupMessageModel: IGroupMessageModel;

  constructor(
    profileModel: IUserProfileModel,
    groupChatModel: IGroupModel,
    groupMessageModel: IGroupMessageModel
  ) {
    this.#profileModel = profileModel;
    this.#groupChatModel = groupChatModel;
    this.#groupMessageModel = groupMessageModel;
  }

  async createGroup(adminId: string, name: string, memberIds: string[]) {
    if (!memberIds.includes(adminId)) memberIds.push(adminId);

    const memberObjIds = memberIds.map((id) => new mongoose.Types.ObjectId(id));

    const adminProfile = await this.#profileModel.findOne({ user: adminId });
    if (!adminProfile) throw new Error("Admin profile not found");

    for (const memberId of memberObjIds) {
      if (
        !memberId.equals(adminProfile.user) &&
        !adminProfile.friends?.some((fid) => fid.equals(memberId))
      ) {
        throw new Error("Can only add friends to group");
      }
    }

    const group = new this.#groupChatModel({
      name,
      admin: new mongoose.Types.ObjectId(adminId),
      members: memberObjIds,
    });

    return group.save();
  }

  async sendGroupMessage(
    senderId: string,
    groupId: string,
    text?: string,
    file?: string
  ) {
    const group = await this.#groupChatModel.findById(groupId);
    if (!group) throw new Error("Group not found");

    // if (!group.members.some((m) => m.equals(senderId))) {
    //   throw new Error("You are not a member of this group");
    // }

    const message = new this.#groupMessageModel({
      group: new mongoose.Types.ObjectId(groupId),
      sender: new mongoose.Types.ObjectId(senderId),
      text,
      file,
    });

    return message.save();
  }

  async getGroupMessages(groupId: string) {
    return this.#groupMessageModel
      .find({ group: groupId })
      .sort({ createdAt: 1 });
  }
}
