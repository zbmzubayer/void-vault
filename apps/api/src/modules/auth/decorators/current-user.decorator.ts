import type { Request } from "express";

import { createParamDecorator, type ExecutionContext, UnauthorizedException } from "@nestjs/common";

import type { AccessTokenPayload } from "../auth.types.js";

export const CurrentUser = createParamDecorator(
  (data: keyof AccessTokenPayload | undefined, context: ExecutionContext) => {
    const request = context.switchToHttp().getRequest<Request>();
    const auth = request.auth;

    if (!auth) {
      throw new UnauthorizedException("User not authenticated");
    }

    return data ? auth[data] : auth;
  }
);
