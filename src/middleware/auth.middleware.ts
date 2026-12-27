import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { AppError } from "../utils/errors";

declare global {
  namespace Express {
    interface Request { userId?: string; }
  }
}

export function protect(req: Request, _res: Response, next: NextFunction): void {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) throw new AppError(401, "Authentication required");
    const token = header.split(" ")[1];
    const payload = jwt.verify(token, env.accessSecret) as { sub: string };
    req.userId = payload.sub;
    next();
  } catch (error) {
    next(error instanceof AppError ? error : new AppError(401, "Invalid or expired access token"));
  }
}
