import { Injectable } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { Strategy, ExtractJwt } from "passport-jwt";
import * as jwksRsa from "jwks-rsa";
import { ConfigService } from "@nestjs/config";
import { AuthUser } from "./interfaces/auth-user.interface";
import pino from "pino";

interface JwtPayload {
  sub: string;
  email: string;
  realm_access?: { roles: string[] };
}

const logger = pino({
  name: "JwtStrategy",
  level: process.env.NODE_ENV === "development" ? "debug" : "info",
});

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private configService: ConfigService) {
    const jwksUri = configService.getOrThrow<string>("KEYCLOAK_JWKS_URI");
    const issuer = configService.get<string>("KEYCLOAK_ISSUER");
    const audience = configService.get<string>("KEYCLOAK_AUDIENCE");

    if (process.env.NODE_ENV === "development") {
      logger.debug({ jwksUri, issuer, audience }, "JwtStrategy initialized");
    }

    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      issuer,
      algorithms: ["RS256"],
      secretOrKeyProvider: jwksRsa.passportJwtSecret({
        cache: true,
        rateLimit: true,
        jwksRequestsPerMinute: 5,
        jwksUri,
      }),
    });
  }

  // validate вызывается после успешной подписи токена
  validate(payload: JwtPayload): AuthUser {
    const user: AuthUser = {
      userId: payload.sub,
      email: payload.email,
      roles: payload.realm_access?.roles ?? [],
    };

    return user;
  }
}
