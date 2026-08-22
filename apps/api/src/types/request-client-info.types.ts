export type RequestClientDeviceType =
  | "mobile"
  | "tablet"
  | "desktop"
  | "smarttv"
  | "wearable"
  | "console"
  | "embedded"
  | "unknown";

export interface RequestClientDeviceInfo {
  browser: string | null;
  browserVersion: string | null;
  os: string | null;
  osVersion: string | null;
  deviceType: RequestClientDeviceType;
  deviceVendor: string | null;
  deviceModel: string | null;
  isBot: boolean;
}

export interface IRequestClientInfo {
  ip: string;
  userAgent: string;
  device: RequestClientDeviceInfo;
  raw: {
    forwardedFor: string | null;
    realIp: string | null;
  };
}
