import { createClient, type RedisClientType } from "redis";

import { Injectable, Logger, OnApplicationShutdown, OnModuleInit } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import type { AppEnv } from "../../config/env.validation.js";

@Injectable()
export class RedisService implements OnModuleInit, OnApplicationShutdown {
  private readonly logger = new Logger(RedisService.name);
  private readonly client: RedisClientType;

  constructor(config: ConfigService<AppEnv, true>) {
    const url = config.get("REDIS_URL");
    this.client = createClient({ url });
    this.registerEventListeners();
  }

  getClient(): RedisClientType {
    return this.client;
  }

  async ping(): Promise<boolean> {
    try {
      return (await this.client.ping()) === "PONG";
    } catch (error: unknown) {
      this.logger.warn(
        `Redis ping failed: ${error instanceof Error ? error.message : String(error)}`
      );
      return false;
    }
  }

  async onModuleInit(): Promise<void> {
    try {
      await this.client.connect();

      this.logger.log("Redis connected successfully");
    } catch (error) {
      this.logger.error(
        `Failed to connect to Redis: ${error instanceof Error ? error.message : String(error)}`,
        error instanceof Error ? error.stack : undefined
      );

      throw error;
    }
  }

  async onApplicationShutdown(): Promise<void> {
    if (this.client.isOpen) {
      try {
        await this.client.quit();

        this.logger.log("Redis connection closed gracefully");
      } catch (error) {
        this.logger.error(
          `Failed to close Redis connection gracefully: ${
            error instanceof Error ? error.message : String(error)
          }`,
          error instanceof Error ? error.stack : undefined
        );
      }
    }
  }

  /** Register event listeners for the Redis client. */
  private registerEventListeners(): void {
    this.client.on("connect", () => {
      this.logger.debug("Redis socket connection established");
    });

    this.client.on("ready", () => {
      this.logger.log("Redis connection ready");
    });

    this.client.on("reconnecting", () => {
      this.logger.warn("Redis reconnecting...");
    });

    this.client.on("end", () => {
      this.logger.warn("Redis connection closed");
    });

    this.client.on("error", (error) => {
      this.logger.error(`Redis connection error: ${error.message}`, error.stack);
    });
  }
}
