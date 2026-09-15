import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { APP_GUARD } from "@nestjs/core";
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";

import { AppController } from "./app.controller.js";
import { AppService } from "./app.service.js";
import type { AppEnv } from "./config/env.validation.js";
import { validateEnv } from "./config/env.validation.js";
import { QueueModule } from "./infra/queue/queue.module.js";
import { RedisModule } from "./infra/redis/redis.module.js";
import { AuthModule } from "./modules/auth/auth.module.js";
import { AuthGuard } from "./modules/auth/guards/auth.guard.js";
import { VaultModule } from "./modules/vault/vault.module.js";
import { PrismaModule } from "./prisma/prisma.module.js";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      validate: validateEnv,
    }),
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService<AppEnv, true>) => [
        {
          ttl: configService.get("THROTTLER_TTL"),
          limit: configService.get("THROTTLER_LIMIT"),
        },
      ],
    }),
    // Infra
    PrismaModule,
    RedisModule,
    QueueModule,
    // Modules
    AuthModule,
    VaultModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    {
      provide: APP_GUARD,
      useClass: AuthGuard,
    },
  ],
})
export class AppModule {}
