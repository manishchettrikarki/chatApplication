import { Request, Response, NextFunction } from "express";
import { IUserService } from "./user.service";
import { AuthenticatedRequest } from "../../types/authenticated.type";

//
export class UserController {
  #service: IUserService;

  //
  constructor(service: IUserService) {
    this.#service = service;
  }

  //
  getAllUsers = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      const result = await this.#service.getAllUsers({ page, limit });

      return res.json({ success: true, ...result });
    } catch (error) {
      next(error);
    }
  };

  //update user profile
  updateProfile = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const userId = req?.user?.id || "";
      const data = req.body as any;

      if (req.file) {
        data.avatar = `/uploads/${req.file.filename}`;
      }

      const updatedProfile = await this.#service.updateProfile(userId, data);

      return res.json({
        success: true,
        message: "Profile updated successfully",
        data: updatedProfile,
      });
    } catch (error) {
      next(error);
    }
  };

  // GET /profile
  getProfile = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const userId = req?.user?.id || "";
      const profile = await this.#service.getProfile(userId);

      if (!profile)
        return res
          .status(404)
          .json({ success: false, message: "Profile not found" });

      return res.json({ success: true, data: profile });
    } catch (error) {
      next(error);
    }
  };

  sendFriendRequest = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const senderId = req?.user?.id || "";
      const { receiverId } = req.body;
      const result = await this.#service.sendFriendRequest(
        senderId,
        receiverId
      );
      res.json(result);
    } catch (err) {
      next(err);
    }
  };

  acceptFriendRequest = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const receiverId = req?.user?.id || "";
      const { senderId } = req.body;

      console.log(receiverId, senderId);
      const result = await this.#service.acceptFriendRequest(
        receiverId,
        senderId
      );
      res.json(result);
    } catch (err) {
      next(err);
    }
  };

  rejectFriendRequest = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const receiverId = req?.user?.id || "";
      const { senderId } = req.body;
      const result = await this.#service.rejectFriendRequest(
        receiverId,
        senderId
      );
      res.json(result);
    } catch (err) {
      next(err);
    }
  };

  getFriends = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const userId = req?.user?.id || "";
      const friends = await this.#service.getFriends(userId);
      res.json({ success: true, friends });
    } catch (err) {
      next(err);
    }
  };

  // async getMe(req: Request, res: Response) {
  //   try {
  //     const userId = req.user?.id;

  //     if (!userId) {
  //       return res.status(401).json({ message: "Unauthorized" });
  //     }

  //     const user = await UserModel.findById(userId)
  //       .select("-password -refreshToken")
  //       .lean();

  //     if (!user) {
  //       return res.status(404).json({ message: "User not found" });
  //     }

  //     // if frontend requests token refresh
  //     const refreshToken = req.headers["x-refresh-token"] as string;
  //     let newAccessToken: string | null = null;

  //     if (refreshToken) {
  //       const valid = await verifyRefreshToken(refreshToken);
  //       if (valid && valid.userId === userId) {
  //         newAccessToken = generateAccessToken({ id: userId });
  //       }
  //     }

  //     res.status(200).json({
  //       user,
  //       accessToken: newAccessToken, // optional new token
  //     });
  //   } catch (error) {
  //     console.error("Error in /me:", error);
  //     res.status(500).json({ message: "Server error" });
  //   }
  // }
}
