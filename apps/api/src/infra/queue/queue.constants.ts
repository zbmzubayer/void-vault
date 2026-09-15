import type { DefaultJobOptions } from "bullmq";

/** Shared job defaults applied to every BullMQ queue via the root module. */
export const DEFAULT_JOB_OPTIONS: DefaultJobOptions = {
  attempts: 5,
  backoff: { type: "exponential", delay: 5_000 },
  removeOnComplete: 1000,
  removeOnFail: 5000,
};

/**
 * Queue names are infrastructure-level identifiers.
 *
 * Queues are registered by the domain module that owns
 * and processes the queue.
 */
export const QUEUE_NAMES = {
  EMAIL: "email",
} as const;

export type QueueName = (typeof QUEUE_NAMES)[keyof typeof QUEUE_NAMES];

/**
 * Job names are scoped to their owning queue.
 *
 * The queue name must not be duplicated in the job name.
 */
export const JOB_NAMES = {
  EMAIL: {
    SEND: "send",
  },
} as const;
