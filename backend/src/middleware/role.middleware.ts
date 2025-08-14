import { Role } from "@prisma/client";
import { Request, Response, NextFunction } from "express";

export const roleMiddleware = (allowedRoles: Role[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
     //@ts-ignore
    const user = req.user; // set in authMiddleware
    if (!user || !allowedRoles.includes(user.role)) {
      return res.status(403).json({ message: "Forbidden: Insufficient role" });
    }
    next();
  };
};
