import { Injectable, NestMiddleware } from "@nestjs/common";
import { Request, Response, NextFunction } from "express";
import { randomUUID } from "crypto";
import pino from "pino";

const logger = pino({ name: "HttpLoggerMiddleware" });

@Injectable()
export class HttpLoggerMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const start = Date.now();

    // correlation id
    const reqId = (req.headers["x-request-id"] as string) || randomUUID();
    req.headers["x-request-id"] = reqId;

    res.setHeader("x-request-id", reqId);

    res.on("finish", () => {
      const duration = Date.now() - start;
      const user = (req as any).user;

      logger.info({
        reqId,
        method: req.method,
        url: req.originalUrl,
        statusCode: res.statusCode,
        durationMs: duration,
        user: user
          ? {
              id: user.sub,
              username: user.preferred_username,
              email: user.email,
              roles: user.realm_access?.roles,
            }
          : null,
      });
    });

    next();
  }
}
