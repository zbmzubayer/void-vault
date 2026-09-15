import { createNodeRedisClient } from "bullmq";
import { createClient } from "redis";

import { BullModule } from "@nestjs/bullmq";
import { Logger, Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import type { AppEnv } from "../../config/env.validation.js";
import { DEFAULT_JOB_OPTIONS } from "./queue.constants.js";

@Module({
  imports: [
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<AppEnv, true>) => {
        const logger = new Logger("BullMQ.Redis");

        const client = createClient({ url: config.get("REDIS_URL") });

        client.on("error", (error) => {
          logger.error(`Redis connection error: ${error.message}`, error.stack);
        });

        client.on("reconnecting", () => {
          logger.warn("Redis reconnecting...");
        });

        client.on("ready", () => {
          logger.log("Redis connection ready");
        });

        client.on("end", () => {
          logger.warn("Redis connection closed");
        });

        return {
          connection: createNodeRedisClient(client),
          prefix: config.get("REDIS_KEY_PREFIX"),
          defaultJobOptions: DEFAULT_JOB_OPTIONS,
        };
      },
    }),
  ],
  exports: [BullModule],
})
export class QueueModule {}
