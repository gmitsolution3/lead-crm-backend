import crypto from "crypto";
import { fromNodeHeaders } from "better-auth/node";
import { NextFunction, Request, Response } from "express";
import { auth } from "../config/auth";

export interface AuthenticatedRequest extends Request {
  user?: typeof auth.$Infer.Session.user;
}

export const authenticate = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });

    if (!session?.user) {
      return res.status(401).json({
        success: false,
        statusCode: 401,
        message: "Authentication required",
      });
    }

    if ((session.user as any).banned) {
      return res.status(403).json({
        success: false,
        statusCode: 403,
        message: "Your account has been suspended by an administrator",
      });
    }

    req.user = session.user;

    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Allows either a valid Better Auth session OR a matching `x-extension-token`
 * header (for Chrome Extension lead-sync endpoints).
 */
export const authenticateOrExtension = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) => {
  const configuredKey = process.env.EXTENSION_API_KEY;
  const rawHeader = req.headers["x-extension-token"];
  const providedKey = Array.isArray(rawHeader) ? rawHeader[0] : rawHeader;

  if (configuredKey && providedKey) {
    const expectedBuf = Buffer.from(configuredKey, "utf8");
    const providedBuf = Buffer.from(providedKey, "utf8");
    if (
      expectedBuf.length === providedBuf.length &&
      crypto.timingSafeEqual(expectedBuf, providedBuf)
    ) {
      req.user = {
        id: "chrome_extension",
        name: "Chrome Extension",
        email: "",
        role: "moderator",
      } as any;
      return next();
    }
  }

  return authenticate(req, res, next);
};
