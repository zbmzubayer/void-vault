import { type Request } from "express";
import { UAParser } from "ua-parser-js";

import { createParamDecorator, type ExecutionContext } from "@nestjs/common";

import {
  type IRequestClientInfo,
  type RequestClientDeviceInfo,
  type RequestClientDeviceType,
} from "../../types/request-client-info.types.js";

const BOT_PATTERN = /bot|crawler|spider|scrapy|curl|wget|python-requests|httpclient|java\//i;

const FALLBACK_IP = "127.0.0.1";

export const RequestClientInfo = createParamDecorator(
  <K extends keyof IRequestClientInfo>(
    keys: K[] | undefined,
    context: ExecutionContext
  ): Pick<IRequestClientInfo, K> | IRequestClientInfo => {
    const request = context.switchToHttp().getRequest<Request>();
    const clientInfo = extractClientInfo(request);

    if (!keys || keys.length === 0) {
      return clientInfo;
    }

    const result = {} as Pick<IRequestClientInfo, K>;
    for (const key of keys) {
      result[key] = clientInfo[key];
    }
    return result;
  }
);

function extractClientInfo(request: Request): IRequestClientInfo {
  const forwardedFor = getHeader(request, "x-forwarded-for");
  const realIp = getHeader(request, "x-real-ip");
  const userAgent = getHeader(request, "user-agent") ?? "";

  return {
    ip: resolveIp({ forwardedFor, realIp, requestIp: request.ip ?? null }),
    userAgent,
    device: parseUserAgent(userAgent),
    raw: {
      forwardedFor,
      realIp,
    },
  };
}

function resolveIp(options: {
  forwardedFor: string | null;
  realIp: string | null;
  requestIp: string | null;
}): string {
  if (options.forwardedFor) {
    const first = options.forwardedFor.split(",")[0]?.trim();
    if (first) return first;
  }

  if (options.realIp) return options.realIp;
  if (options.requestIp) return options.requestIp;

  return FALLBACK_IP;
}

function parseUserAgent(userAgent: string): RequestClientDeviceInfo {
  const parsed = new UAParser(userAgent).getResult();
  const isBot = BOT_PATTERN.test(userAgent);

  return {
    browser: parsed.browser.name ?? null,
    browserVersion: parsed.browser.version ?? null,
    os: parsed.os.name ?? null,
    osVersion: parsed.os.version ?? null,
    deviceType: normalizeDeviceType(parsed.device.type, isBot),
    deviceVendor: parsed.device.vendor ?? null,
    deviceModel: parsed.device.model ?? null,
    isBot,
  };
}

function normalizeDeviceType(type: string | undefined, isBot: boolean): RequestClientDeviceType {
  if (isBot) return "unknown";
  if (!type) return "desktop";

  switch (type) {
    case "mobile":
    case "tablet":
    case "smarttv":
    case "wearable":
    case "console":
    case "embedded":
      return type;
    default:
      return "unknown";
  }
}

function getHeader(request: Request, name: string): string | null {
  const value = request.headers[name];
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value[0] ?? null;
  return null;
}
