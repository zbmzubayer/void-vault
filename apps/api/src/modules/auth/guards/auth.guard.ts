import type { Request } from "express";

import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";

import { PrismaService } from "../../../prisma/prisma.service.js";
import { AuthTokenService } from "../auth-token.service.js";
import { IS_PUBLIC_KEY } from "../decorators/public.decorator.js";

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly authTokenService: AuthTokenService,
    private readonly prismaService: PrismaService
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<Request>();
    const token = this.extractAccessToken(request);

    if (!token) {
      throw new UnauthorizedException("Session token missing or invalid");
    }

    try {
      const { sub, email, sid } = await this.authTokenService.verifyAccessToken(token);

      // The JWE alone is not enough: revocation (logout, password change) must
      // take effect immediately, not only when the access token expires.
      const session = await this.prismaService.session.findUnique({
        where: { id: sid },
        select: { revokedAt: true, expiresAt: true },
      });

      if (!session || session.revokedAt || session.expiresAt < new Date()) {
        throw new UnauthorizedException("Session revoked or expired");
      }

      request.auth = { id: sub, email, sid };

      return true;
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new UnauthorizedException("Invalid or expired session token");
    }
  }

  private extractAccessToken(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(" ") ?? [];

    if (type === "Bearer" && token) {
      return token;
    }

    return request.cookies?.[this.authTokenService.accessCookieName];
  }
}
