import { createHash, randomUUID } from "node:crypto";
import type { Response } from "express";
import { EncryptJWT, type JWTPayload, jwtDecrypt } from "jose";
import { JWTExpired } from "jose/errors";
import ms, { type StringValue } from "ms";

import {
  Injectable,
  InternalServerErrorException,
  Logger,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import { type AppEnv } from "../../config/env.validation.js";
import type { AccessTokenPayload, JWTClaims, RefreshTokenPayload } from "./auth.types.js";

@Injectable()
export class AuthTokenService {
  private readonly accessTokenSecretKey: Uint8Array;
  private readonly refreshTokenSecretKey: Uint8Array;
  private readonly authTokenIssuer: JWTClaims["iss"];
  private readonly authTokenAudience: JWTClaims["aud"];
  private readonly accessTokenTTL: number;
  private readonly refreshTokenTTL: number;

  constructor(private readonly configService: ConfigService<AppEnv, true>) {
    this.accessTokenSecretKey = createHash("sha256")
      .update(this.configService.get("AUTH_ACCESS_TOKEN_SECRET"))
      .digest();
    this.refreshTokenSecretKey = createHash("sha256")
      .update(this.configService.get("AUTH_REFRESH_TOKEN_SECRET"))
      .digest();
    this.authTokenIssuer = this.configService.get("AUTH_TOKEN_ISSUER");
    this.authTokenAudience = this.configService
      .get<string>("AUTH_TOKEN_AUDIENCE")
      .split(",")
      .map((aud) => aud.trim());
    this.accessTokenTTL = ms(this.configService.get("AUTH_ACCESS_TOKEN_TTL") as StringValue);
    this.refreshTokenTTL = ms(this.configService.get("AUTH_REFRESH_TOKEN_TTL") as StringValue);
  }

  async generateAccessToken(
    payload: Omit<AccessTokenPayload, "typ" | "iss" | "aud" | "jti">
  ): Promise<string> {
    return this.encryptJWT(
      this.configService.get<string>("AUTH_ACCESS_TOKEN_TTL"),
      this.accessTokenSecretKey,
      {
        typ: "ACCESS",
        sub: payload.sub,
        sid: payload.sid,
        email: payload.email,
        jti: randomUUID(),
        iss: this.authTokenIssuer,
        aud: this.authTokenAudience,
      }
    );
  }

  async generateRefreshToken(
    payload: Omit<RefreshTokenPayload, "typ" | "iss" | "aud">
  ): Promise<string> {
    return this.encryptJWT(
      this.configService.get<string>("AUTH_REFRESH_TOKEN_TTL"),
      this.refreshTokenSecretKey,
      {
        typ: "REFRESH",
        sub: payload.sub,
        sid: payload.sid,
        jti: payload.jti,
        iss: this.authTokenIssuer,
        aud: this.authTokenAudience,
      }
    );
  }

  async verifyAccessToken(token: string): Promise<AccessTokenPayload> {
    try {
      const { payload } = await jwtDecrypt<AccessTokenPayload>(token, this.accessTokenSecretKey, {
        audience: this.authTokenAudience,
        issuer: this.authTokenIssuer,
      });

      Logger.log(payload);

      return payload;
    } catch (error) {
      if (error instanceof JWTExpired) {
        throw new UnauthorizedException("Access token expired");
      } else {
        throw new UnauthorizedException("Invalid access token");
      }
    }
  }

  async verifyRefreshToken(token: string): Promise<RefreshTokenPayload> {
    try {
      const { payload } = await jwtDecrypt<RefreshTokenPayload>(token, this.refreshTokenSecretKey, {
        audience: this.authTokenAudience,
        issuer: this.authTokenIssuer,
      });

      return payload;
    } catch (error) {
      if (error instanceof JWTExpired) {
        throw new UnauthorizedException("Refresh token expired");
      } else {
        throw new UnauthorizedException("Invalid refresh token");
      }
    }
  }

  get accessCookieName() {
    return this.configService.get<string>("AUTH_ACCESS_COOKIE_NAME");
  }

  get refreshCookieName() {
    return this.configService.get<string>("AUTH_REFRESH_COOKIE_NAME");
  }

  getRefreshTokenExpiresAt() {
    return new Date(Date.now() + this.refreshTokenTTL);
  }

  setAuthCookies(res: Response, accessToken: string, refreshToken: string): void {
    const isProduction = this.configService.get("NODE_ENV") === "production";
    const domain = this.configService.get<string | undefined>("AUTH_COOKIE_DOMAIN");

    res.cookie(this.configService.get("AUTH_ACCESS_COOKIE_NAME"), accessToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: "strict",
      domain,
      path: "/",
      maxAge: this.accessTokenTTL,
    });

    res.cookie(this.configService.get("AUTH_REFRESH_COOKIE_NAME"), refreshToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: "strict",
      domain,
      path: "/",
      maxAge: this.refreshTokenTTL,
    });
  }

  clearAuthCookies(res: Response): void {
    const domain = this.configService.get<string | undefined>("AUTH_COOKIE_DOMAIN");

    res.clearCookie(this.configService.get("AUTH_ACCESS_COOKIE_NAME"), { domain, path: "/" });
    res.clearCookie(this.configService.get("AUTH_REFRESH_COOKIE_NAME"), { domain, path: "/" });
  }

  private async encryptJWT<T extends AccessTokenPayload | RefreshTokenPayload>(
    expiresIn: string,
    secret: Uint8Array,
    payload: JWTPayload & T
  ): Promise<string> {
    try {
      return await new EncryptJWT(payload)
        .setProtectedHeader({ alg: "dir", enc: "A256GCM" })
        .setSubject(payload.sub)
        .setIssuedAt()
        .setExpirationTime(expiresIn)
        .setJti(payload.jti)
        .setIssuer(payload.iss)
        .setAudience(payload.aud)
        .encrypt(secret);
    } catch {
      throw new InternalServerErrorException("Failed to generate token");
    }
  }
}
