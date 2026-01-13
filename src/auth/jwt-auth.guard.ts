import { ExecutionContext, Injectable } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { Reflector } from "@nestjs/core";
import pino from "pino";
import { Request } from "express";
import { IS_PUBLIC_KEY } from "../common/decorators/public.decorator";

const logger = pino({ name: "JwtAuthGuard" });

@Injectable()
export class JwtAuthGuard extends AuthGuard("jwt") {
  constructor(private reflector: Reflector) {
    super();
  }

  canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    return super.canActivate(context);
  }

  handleRequest(
    err: any,
    user: any,
    info: any,
    context: ExecutionContext,
    status?: any
  ) {
    const req: Request = context.switchToHttp().getRequest<Request>();
    const reqId = (req.headers["x-request-id"] as string) || "no-req-id";

    if (err || !user) {
      logger.warn({
        reqId,
        user: user ?? null,
        err,
        info,
        method: req.method,
        url: req.originalUrl,
        msg: "JWT authentication failed",
      });
    }
    if (user) {
      logger.info({
        msg: "JWT token validated successfully",
        reqId,
        user: {
          id: user.userId,
          email: user.email,
          roles: user.roles,
        },
      });
    }

    return super.handleRequest(err, user, info, context, status);
  }
}
