import { Response, NextFunction } from "express";
import { IMessageService } from "./message.service";
import { SendMessageSchema } from "./message.validation";
import { AuthenticatedRequest } from "../../types/authenticated.type";
import { upload } from "../../middleware/upload";

export class MessageController {
  #service: IMessageService;

  constructor(service: IMessageService) {
    this.#service = service;
  }

  // get all chats
  getChats = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const userId = req?.user?.id as string;
      const response = await this.#service.getChats(userId);
      return res.json({ success: true, response });
    } catch (error) {
      next(error);
    }
  };

  sendMessage = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const senderId = req.user?.id as string;
      const { receiverId, text } = req.body;

      const fileUrl = req.file ? `/uploads/${req.file.filename}` : undefined;

      const message = await this.#service.sendMessage(senderId, {
        receiverId,
        text,
        fileUrl,
        fileName: req.file?.originalname,
        fileType: req.file?.mimetype,
      });

      return res.json({ success: true, message });
    } catch (error) {
      next(error);
    }
  };

  getMessagesWithUser = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const userId = req?.user?.id as string;
      const otherUserId = req.params.userId;

      const messages = await this.#service.getMessages(userId, otherUserId);
      return res.json({ success: true, messages });
    } catch (error) {
      next(error);
    }
  };
}
