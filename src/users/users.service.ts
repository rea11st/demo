import { Inject, Injectable } from "@nestjs/common";
import { Db } from "mongodb";

@Injectable()
export class UsersService {
  constructor(@Inject("MONGO_DB") private readonly db: Db) {}

  async findAll() {
    return this.db.collection("users").find({}).toArray();
  }
}
