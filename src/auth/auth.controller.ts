import { Controller, Get } from "@nestjs/common";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { AuthUser } from "../auth/interfaces/auth-user.interface";

@Controller("auth")
export class AuthController {
  @Get("profile")
  getProfile(@CurrentUser() user: AuthUser) {
    return { message: "Профиль пользователя", user };
  }
}
