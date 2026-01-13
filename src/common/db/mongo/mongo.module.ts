import { Module, Global, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { MongoClient, Db } from "mongodb";
import { MongoLifecycleService } from "./mongo-lifecycle.service";
import { retryWithBackoff } from "./mongo.utils";

@Global()
@Module({
  providers: [
    {
      provide: "MONGO_CONNECTION",
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => {
        const logger = new Logger("MongoDB");

        const uri = configService.get<string>("MONGO_URI");
        const dbName = configService.get<string>("MONGO_DB");

        if (!uri || !dbName) {
          logger.error("MONGO_URI or MONGO_DB is not defined");
          throw new Error("MongoDB configuration error");
        }

        try {
          const client = new MongoClient(uri);
          await retryWithBackoff(
            async () => {
              logger.log("Connecting to MongoDB...");
              await client.connect();
              logger.log("MongoDB connected");
            },
            5,
            500,
            2
          );
          logger.log("MongoDB connection established");

          return { client, db: client.db(dbName) };
        } catch (err) {
          logger.error("Failed to connect to MongoDB", err);
          throw err;
        }
      },
    },
    {
      provide: "MONGO_DB",
      inject: ["MONGO_CONNECTION"],
      useFactory: (conn: { db: Db }) => conn.db,
    },
    MongoLifecycleService,
  ],
  exports: ["MONGO_DB", "MONGO_CONNECTION"],
})
export class MongoModule {}
