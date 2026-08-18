import { Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";

import { setupNestApp } from "./app.js";
import { AppModule } from "./app.module.js";
import { type AppEnv } from "./config/env.validation.js";

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  const logger = new Logger("Bootstrap");
  const configService = app.get(ConfigService<AppEnv, true>);

  setupNestApp(app);

  await app.listen(configService.get("PORT"));

  const appUrl = await app.getUrl();
  logger.log(`Application is running on: ${appUrl}`);
}

bootstrap().catch((error: unknown) => {
  new Logger("Bootstrap").error(error);
  process.exit(1);
});
