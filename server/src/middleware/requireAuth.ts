import type { NextFunction, Request, Response } from "express";
import { verifyToken } from "../auth";

declare global {
  namespace Express {
    interface Request {
      userId?: number;
    }
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice("Bearer ".length) : undefined;
  if (!token) {
    return res.status(401).json({ error: "인증이 필요합니다." });
  }
  const payload = verifyToken(token);
  if (!payload) {
    return res.status(401).json({ error: "유효하지 않은 토큰입니다." });
  }
  req.userId = payload.userId;
  next();
}
