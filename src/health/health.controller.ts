import { Controller, Get, Inject } from "@nestjs/common";
import { HealthCheck, HealthCheckService } from "@nestjs/terminus";
import { MongoClient } from "mongodb";
import { retry, withTimeout } from "./health.utils";
import { Public } from "../common/decorators/public.decorator";

@Controller("health")
export class HealthController {
  constructor(
    private health: HealthCheckService,
    @Inject("MONGO_CONNECTION")
    private readonly mongo: { client: MongoClient }
  ) {}

  @Public()
  @Get("ready")
  @HealthCheck()
  async ready() {
    return this.health.check([
      async () => {
        await retry(
          () => withTimeout(this.mongo.client.db().command({ ping: 1 }), 1000),
          3,
          200
        );

        return {
          mongo: {
            status: "up",
          },
        };
      },
    ]);
  }

  @Public()
  @Get("live")
  live() {
    return {
      status: "ok",
      timestamp: new Date().toISOString(),
    };
  }
}
