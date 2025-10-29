import jwt from "jsonwebtoken";
import { Socket } from "socket.io";

/**
 * Verifies JWT and attaches normalized user data to the socket
 */
export function socketAuthenticate(socket: Socket, token?: string) {
  if (!token) return null;

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET as string) as any;

    // Normalize the user data
    const user = {
      id: payload.id || payload._id || payload.userId,
      email: payload.email,
      name: payload.name,
    };

    socket.data.user = user;
    return user;
  } catch {
    return null;
  }
}
