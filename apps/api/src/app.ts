import compression from "compression";
import cookieParser from "cookie-parser";
import helmet from "helmet";

import { ValidationPipe, VersioningType } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { NestExpressApplication } from "@nestjs/platform-express";

import type { AppEnv } from "./config/env.validation.js";

export function setupNestApp(app: NestExpressApplication) {
  const configService = app.get(ConfigService<AppEnv, true>);

  app.enableShutdownHooks();

  app.setGlobalPrefix("api");
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: "1",
  });

  app.enableCors({
    origin:
      configService
        .get<string>("CORS_ORIGIN")
        ?.split(",")
        .map((origin) => origin.trim()) || "*",
    credentials: true,
  });

  app.use(helmet());
  app.use(cookieParser());
  app.use(compression());

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    })
  );
}
