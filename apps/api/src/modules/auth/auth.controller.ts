import type { Request, Response } from "express";

import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import {
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiTags,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler";

import type { AppEnv } from "../../config/env.validation.js";
import { AuthService } from "./auth.service.js";
import { AuthTokenService } from "./auth-token.service.js";
import { CurrentUser } from "./decorators/current-user.decorator.js";
import { AuthUserResponseDto } from "./dto/auth-user-response.dto.js";
import { LoginRequestDto } from "./dto/request/login-request.dto.js";
import { RegisterRequestDto } from "./dto/request/register-request.dto.js";
import { AuthSessionResponseDto } from "./dto/response/auth-session-response.dto.js";
import { AuthGuard } from "./guards/auth.guard.js";

@ApiTags("Auth")
@Controller("auth")
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly authTokenService: AuthTokenService,
    private readonly configService: ConfigService<AppEnv, true>
  ) {}

  @Post("register")
  @Throttle({ default: { limit: 3, ttl: 600_000 } })
  @ApiCreatedResponse({ type: AuthUserResponseDto })
  @ApiConflictResponse({ description: "An account with that email already exists" })
  async register(
    @Body() dto: RegisterRequestDto,
    @Req() request: Request
  ): Promise<AuthUserResponseDto> {
    const result = await this.authService.register(dto, this.getRequestContext(request));

    return result;
  }

  @Post("login")
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ApiOkResponse({ type: AuthSessionResponseDto })
  @ApiUnauthorizedResponse({ description: "Invalid email or password" })
  async login(
    @Body() dto: LoginRequestDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response
  ): Promise<AuthSessionResponseDto> {
    const result = await this.authService.login(dto, this.getRequestContext(request));
    this.authTokenService.setAuthCookies(response, result.accessToken, result.refreshToken);

    return result;
  }

  @Post("refresh")
  @ApiOkResponse({ type: AuthSessionResponseDto })
  @ApiUnauthorizedResponse({ description: "Missing or invalid refresh token" })
  async refresh(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response
  ): Promise<AuthSessionResponseDto> {
    const refreshToken = request.cookies[this.configService.get("AUTH_REFRESH_COOKIE_NAME")];

    if (!refreshToken) {
      throw new UnauthorizedException("Missing refresh token");
    }
    const result = await this.authService.refresh(refreshToken, this.getRequestContext(request));
    this.authTokenService.setAuthCookies(response, result.accessToken, result.refreshToken);

    return result;
  }

  @Post("logout")
  @ApiOkResponse({ description: "Logged out successfully" })
  @ApiUnauthorizedResponse({ description: "Missing or invalid refresh token" })
  async logout(@Req() request: Request, @Res({ passthrough: true }) response: Response) {
    const refreshToken = request.cookies[this.configService.get("AUTH_REFRESH_COOKIE_NAME")];

    if (!refreshToken) {
      throw new UnauthorizedException("Missing refresh token");
    }

    await this.authService.logout(refreshToken, this.getRequestContext(request));
    this.authTokenService.clearAuthCookies(response);

    return { success: true };
  }

  @UseGuards(AuthGuard)
  @Get("me")
  @ApiOkResponse({ type: AuthUserResponseDto })
  @ApiUnauthorizedResponse({ description: "Invalid or expired access token" })
  async me(@CurrentUser("sub") userId: string): Promise<AuthUserResponseDto> {
    return this.authService.me(userId);
  }

  private getRequestContext(request: Request) {
    return {
      userAgent: request.get("user-agent") ?? null,
      ipAddress: request.ip ?? null,
    };
  }
}
