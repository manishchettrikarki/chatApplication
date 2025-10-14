import { Response, NextFunction } from "express";
import { IGroupService } from "./groupChat.service";
import { AuthenticatedRequest } from "../../types/authenticated.type";

export class GroupChatController {
  #service: IGroupService;

  constructor(service: IGroupService) {
    this.#service = service;
  }

  createGroup = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const adminId = req?.user?.id as string;
      const { name, memberIds } = req.body;
      const group = await this.#service.createGroup(adminId, name, memberIds);
      res.json({ success: true, group });
    } catch (err) {
      next(err);
    }
  };

  sendGroupMessage = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const senderId = req?.user?.id as string;
      const { groupId, text } = req.body;
      const file = req.file ? `/uploads/${req.file.filename}` : undefined;

      const message = await this.#service.sendGroupMessage(
        senderId,
        groupId,
        text,
        file
      );
      res.json({ success: true, message });
    } catch (err) {
      next(err);
    }
  };

  getGroupMessages = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const { groupId } = req.params;
      const messages = await this.#service.getGroupMessages(groupId);
      res.json({ success: true, messages });
    } catch (err) {
      next(err);
    }
  };
}
