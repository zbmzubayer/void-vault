import type { Server } from "node:http";

import { Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";

import type { AppEnv } from "./config/env.validation.js";

export async function generateSwagger(app: NestExpressApplication<Server>) {
  const logger = new Logger("Swagger");

  logger.log(`Generating Swagger documentation...\n`);

  const appName = app.get(ConfigService<AppEnv, true>).get<string>("APP_NAME");

  const config = new DocumentBuilder()
    .setTitle(appName)
    .setDescription(`API documentation for ${appName}`)
    .setVersion("1.0")
    .addBearerAuth(
      {
        type: "http",
        scheme: "Bearer",
        bearerFormat: "JWE",
        in: "header",
      },
      "token"
    )
    .addSecurityRequirements("token")
    .build();

  const document = SwaggerModule.createDocument(app, config);
  const swaggerURL = "docs";

  SwaggerModule.setup(swaggerURL, app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });
}
