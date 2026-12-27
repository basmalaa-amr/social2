import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/errors";

export function notFound(_req: Request, _res: Response, next: NextFunction): void {
  next(new AppError(404, "Route not found"));
}
export function errorHandler(error: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (typeof error === "object" && error !== null && "name" in error && error.name === "MulterError") {
    res.status(400).json({ success: false, message: "Upload failed: file is too large or invalid" });
    return;
  }
  if (error instanceof AppError) {
    res.status(error.statusCode).json({ success: false, message: error.message });
    return;
  }
  if (typeof error === "object" && error !== null && "name" in error && error.name === "ValidationError") {
    res.status(400).json({ success: false, message: "Invalid data", error });
    return;
  }
  if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
    res.status(409).json({ success: false, message: "Email or username already exists" });
    return;
  }
  console.error(error);
  res.status(500).json({ success: false, message: "Internal server error" });
}
