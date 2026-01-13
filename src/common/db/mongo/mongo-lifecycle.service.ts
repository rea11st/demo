import { Injectable, Logger, OnModuleDestroy, Inject } from "@nestjs/common";
import { MongoClient } from "mongodb";

@Injectable()
export class MongoLifecycleService implements OnModuleDestroy {
  private readonly logger = new Logger("MongoDB");

  constructor(
    @Inject("MONGO_CONNECTION")
    private readonly connection: { client: MongoClient }
  ) {}

  async onModuleDestroy() {
    this.logger.log("Closing MongoDB connection...");
    await this.connection.client.close();
    this.logger.log("MongoDB connection closed");
  }
}
