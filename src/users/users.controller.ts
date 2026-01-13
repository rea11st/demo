import { Controller, Get } from "@nestjs/common";
import { UsersService } from "./users.service";
import { Roles } from "../auth/roles.decorator";

@Controller("users")
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get("list")
  @Roles("admin")
  async getList() {
    return {
      message: "Список пользователей Dragon",
      users: await this.usersService.findAll(),
    };
  }
}
