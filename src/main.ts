import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { ConfigService } from "@nestjs/config";
import { ValidationPipe } from "@nestjs/common";
import helmet from "helmet";
import { AllExceptionsFilter } from "./common/filters/all-exceptions.filter";
import { warn } from "console";
import wrapCliTextByEnvColor from "./common/utils/wrapCliTextByEnvColor";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import pino from "pino";

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  const configService = app.get(ConfigService);

  // Env
  const env = configService.get("NODE_ENV");
  const isProduction = env === "production";

  // Secure
  app.enableCors();
  app.use(helmet());
  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
  app.useGlobalFilters(new AllExceptionsFilter());

  const port = configService.get<number>("PORT", 3000);

  // Logger
  const logger = pino({
    level: process.env.LOG_LEVEL || "info",
    transport: !isProduction
      ? {
          target: "pino-pretty",
          options: {
            colorize: true,
            translateTime: "SYS:standard",
          },
        }
      : undefined,
  });
  app.useLogger({
    log: (msg) => logger.info(msg),
    error: (msg, trace) => logger.error({ trace }, msg),
    warn: (msg) => logger.warn(msg),
    debug: (msg) => logger.debug(msg),
    verbose: (msg) => logger.trace(msg),
  });

  // Swagger
  if (!isProduction) {
    const options = new DocumentBuilder()
      .setTitle("Drgn tech API")
      .setDescription("Drgn tech API description")
      .setVersion("1.0")
      .addTag("Drgn tech")
      .build();
    const document = SwaggerModule.createDocument(app, options, {
      include: [],
    });
    SwaggerModule.setup("api", app, document);
  }
  app.enableShutdownHooks();
  await app.listen(port);
  const envMode = wrapCliTextByEnvColor(env);
  warn(`🚀 Drgn tech API started in ${envMode} mode, on PORT::${port}`);
}
bootstrap();
