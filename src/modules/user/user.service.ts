import { UpdateUserSchema } from "./user.validation";
import { IUserProfileModel } from "./model/user.profile.model";
import { IUserProfileSchema } from "./model/user.profile.schema";
import { IUserModel } from "./model/user.model";
import { Types } from "mongoose";
import {
  paginate,
  PaginationOptions,
  PaginationResult,
} from "../../utils/pagination";

//
export interface IUserService {
  getAllUsers(
    paginationOptions?: PaginationOptions
  ): Promise<PaginationResult<IUserProfileSchema>>;
  updateProfile(
    userId: string,
    data: UpdateUserSchema
  ): Promise<IUserProfileSchema | null>;

  getProfile(userId: string): Promise<IUserProfileSchema | null>;

  //
  sendFriendRequest(senderId: string, receiverId: string): Promise<any>;
  acceptFriendRequest(receiverId: string, senderId: string): Promise<any>;
  rejectFriendRequest(receiverId: string, senderId: string): Promise<any>;
  getFriends(userId: string): Promise<any[]>;
}
//
export class UserService implements IUserService {
  #profileModel: IUserProfileModel;
  // #userModel: IUserModel;

  constructor(profileModel: IUserProfileModel, userModel: IUserModel) {
    this.#profileModel = profileModel;
    // this.#userModel = userModel;
  }

  //
  async getAllUsers(paginationOptions: PaginationOptions = {}) {
    const result = await paginate(this.#profileModel, {
      ...paginationOptions,
      sort: { "user.fullName": 1 }, // optional default sort
    });

    // populate user field after pagination
    const usersWithPopulated = await this.#profileModel.populate(result.data, {
      path: "user",
      select: "username fullName email",
    });

    return {
      data: usersWithPopulated,
      pagination: result.pagination,
    };
  }

  async updateProfile(
    userId: string,
    data: UpdateUserSchema & { avatar?: string }
  ) {
    const updatedProfile = await this.#profileModel
      .findOneAndUpdate(
        { user: userId },
        { $set: data },
        { new: true, upsert: true }
      )
      .populate("user", "username fullName email");

    if (!updatedProfile) throw new Error("Profile not found");
    return updatedProfile;
  }

  //
  async getProfile(userId: string) {
    return this.#profileModel
      .findOne({ user: userId })
      .populate("user", "username fullName email");
  }

  async sendFriendRequest(senderId: string, receiverId: string) {
    if (senderId === receiverId) throw new Error("Cannot add yourself");

    const senderProfile = await this.#profileModel.findOne({ user: senderId });
    const receiverProfile = await this.#profileModel.findOne({
      user: receiverId,
    });

    if (!senderProfile || !receiverProfile) throw new Error("User not found");

    const senderObjId = new Types.ObjectId(senderId);
    const receiverObjId = new Types.ObjectId(receiverId);

    // Already sent?
    if (
      receiverProfile.friendRequestsReceived?.some((id) =>
        id.equals(senderObjId)
      )
    )
      throw new Error("Friend request already sent");

    // Already friends?
    if (receiverProfile.friends?.some((id) => id.equals(senderObjId)))
      throw new Error("You are already friends");

    senderProfile.friendRequestsSent = senderProfile.friendRequestsSent || [];
    receiverProfile.friendRequestsReceived =
      receiverProfile.friendRequestsReceived || [];

    senderProfile.friendRequestsSent.push(receiverObjId);
    receiverProfile.friendRequestsReceived.push(senderObjId);

    await senderProfile.save();
    await receiverProfile.save();

    return { success: true, message: "Friend request sent" };
  }

  // Accept friend request
  async acceptFriendRequest(receiverId: string, senderId: string) {
    const receiverProfile = await this.#profileModel.findOne({
      user: receiverId,
    });

    console.log(senderId);
    const senderProfile = await this.#profileModel.findOne({ user: senderId });
    console.log(senderProfile);

    if (!receiverProfile || !senderProfile) throw new Error("User not found");

    const senderObjId = new Types.ObjectId(senderId);
    const receiverObjId = new Types.ObjectId(receiverId);

    if (
      !receiverProfile.friendRequestsReceived?.some((id) =>
        id.equals(senderObjId)
      )
    )
      throw new Error("No friend request from this user");

    // Remove from requests
    receiverProfile.friendRequestsReceived =
      receiverProfile.friendRequestsReceived.filter(
        (id) => !id.equals(senderObjId)
      );
    senderProfile.friendRequestsSent = senderProfile.friendRequestsSent?.filter(
      (id) => !id.equals(receiverObjId)
    );

    // Add to friends
    receiverProfile.friends = receiverProfile.friends || [];
    senderProfile.friends = senderProfile.friends || [];

    receiverProfile.friends.push(senderObjId);
    senderProfile.friends.push(receiverObjId);

    await receiverProfile.save();
    await senderProfile.save();

    return { success: true, message: "Friend request accepted" };
  }

  // Reject friend request
  async rejectFriendRequest(receiverId: string, senderId: string) {
    const receiverProfile = await this.#profileModel.findOne({
      user: receiverId,
    });
    const senderProfile = await this.#profileModel.findOne({ user: senderId });

    if (!receiverProfile || !senderProfile) throw new Error("User not found");

    const senderObjId = new Types.ObjectId(senderId);
    const receiverObjId = new Types.ObjectId(receiverId);

    receiverProfile.friendRequestsReceived =
      receiverProfile.friendRequestsReceived?.filter(
        (id) => !id.equals(senderObjId)
      ) || [];

    senderProfile.friendRequestsSent =
      senderProfile.friendRequestsSent?.filter(
        (id) => !id.equals(receiverObjId)
      ) || [];

    await receiverProfile.save();
    await senderProfile.save();

    return { success: true, message: "Friend request rejected" };
  }

  // Get friends
  async getFriends(userId: string) {
    const profile = await this.#profileModel
      .findOne({ user: userId })
      .populate("friends", "username fullName email");
    return profile?.friends || [];
  }
}
