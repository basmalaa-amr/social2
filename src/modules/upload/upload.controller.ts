import { Request, Response } from "express";
import * as service from "./upload.service";
export async function profilePicture(req: Request, res: Response) {
  res.json({ success: true, data: await service.saveProfilePicture(req.userId!, req.file) });
}
